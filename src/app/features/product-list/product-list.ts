
import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  OnDestroy
} from '@angular/core';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, EMPTY } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError,
  finalize,
  takeUntil,
  tap
} from 'rxjs/operators';

import { ProductService } from '../../core/services/product';
import { AuthService } from '../../core/services/auth';
import { NotificationService } from '../../core/services/notification';

import {
  Product,
  ProductCategory,
  ProductListResponse
} from '../../core/models/product.model';

import { User } from '../../core/models/auth.model';

interface ProductQuery {
  limit: number;
  skip: number;
  search: string;
  category: string;
}

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss'
})
export class ProductList implements OnInit, OnDestroy {

  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private searchChanges = new Subject<string>();
  private requestChanges = new Subject<ProductQuery>();
  private destroy$ = new Subject<void>();

  products = signal<Product[]>([]);
  categories = signal<ProductCategory[]>([]);
  currentUser = signal<User | null>(null);

  loading = signal(false);
  error = signal('');
  successMessage = signal('');

  searchValue = signal('');
  selectedCategory = signal('');

  page = signal(1);
  readonly pageSize = 10;

  total = signal(0);

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize))
  );

  globalError = this.notification.globalError;
  pendingProduct: Product | null = null;
pendingAction: 'add' | 'edit' | null = null;

  ngOnInit(): void {
    const navigationState = this.router.getCurrentNavigation()?.extras.state
  ?? window.history.state;

if (navigationState?.savedProduct) {
  this.pendingProduct = navigationState.savedProduct as Product;
  this.pendingAction = navigationState.action;
}
  this.route.queryParams.subscribe(params => {
  const page = Number(params['page']) || 1;

  this.page.set(Math.max(1, page));
  this.searchValue.set(params['search'] || '');
  this.selectedCategory.set(params['category'] || '');
});

    this.loadCurrentUser();
    this.loadCategories();

    // Debounced search with switchMap
    this.searchChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.requestProducts();
    });

    // Centralised product requests
    this.requestChanges.pipe(
      switchMap(query => {

        this.loading.set(true);
        this.error.set('');

        return this.productService.getProducts(
          query.limit,
          query.skip,
          query.search,
          query.category
        ).pipe(
          tap(response => this.updateProductList(response)),
          catchError(() => {
            this.error.set('Unable to load products. Please try again.');
            this.products.set([]);
            this.total.set(0);
            return EMPTY;
          }),
          finalize(() => this.loading.set(false))
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe();

    this.requestProducts();
  }

  loadCurrentUser(): void {
    this.authService.getCurrentUser().subscribe({
      next: user => this.currentUser.set(user),
      error: () => this.currentUser.set(null)
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: categories => this.categories.set(categories),
      error: () => this.error.set('Unable to load categories.')
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    this.searchValue.set(value);
    this.page.set(1);
    this.searchChanges.next(value);
  }

  onCategoryChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    this.selectedCategory.set(value);
    this.page.set(1);
    this.requestProducts();
  }

  requestProducts(): void {
  this.router.navigate([], {
    relativeTo: this.route,
    queryParams: {
      page: this.page(),
      search: this.searchValue() || null,
      category: this.selectedCategory() || null
    },
    queryParamsHandling: 'merge'
  });

  this.requestChanges.next({
    limit: this.pageSize,
    skip: (this.page() - 1) * this.pageSize,
    search: this.searchValue(),
    category: this.selectedCategory()
  });
}

  updateProductList(response: ProductListResponse): void {
  let updatedProducts = response.products;
  let updatedTotal = response.total;

  if (this.pendingProduct && this.pendingAction === 'add') {
    updatedProducts = [
  {
    ...this.pendingProduct,
    isLocal: true
  },
  ...response.products
].slice(0, this.pageSize);

    updatedTotal = response.total + 1;
    this.successMessage.set('Product added successfully!');
  }

  if (this.pendingProduct && this.pendingAction === 'edit') {
    const exists = response.products.some(
      product => product.id === this.pendingProduct!.id
    );

    updatedProducts = exists
      ? response.products.map(product =>
          product.id === this.pendingProduct!.id
            ? this.pendingProduct!
            : product
        )
      : [this.pendingProduct, ...response.products].slice(0, this.pageSize);

    this.successMessage.set('Product updated successfully!');
  }

  this.products.set(updatedProducts);
  this.total.set(updatedTotal);

  this.pendingProduct = null;
  this.pendingAction = null;
}

  previousPage(): void {
    if (this.page() > 1) {
      this.page.update(value => value - 1);
      this.requestProducts();
    }
  }

  nextPage(): void {
    if (this.page() < this.totalPages()) {
      this.page.update(value => value + 1);
      this.requestProducts();
    }
  }

  deleteProduct(product: Product): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.title}"?`
    );

    if (!confirmed) {
      return;
    }
    // Handle products added locally
      if (product.isLocal) {
        this.products.update(products =>
          products.filter(item => item.id !== product.id)
        );

        this.total.update(value => Math.max(0, value - 1));

        this.successMessage.set('Product deleted successfully!');
        return;
      }

    this.productService.deleteProduct(product.id).subscribe({
      next: response => {

        if (response.isDeleted) {
          this.products.update(items =>
            items.filter(item => item.id !== product.id)
          );

          this.total.update(value => Math.max(0, value - 1));

          this.successMessage.set(
            `"${product.title}" deleted successfully.`
          );

          if (this.products().length === 0 && this.page() > 1) {
            this.previousPage();
          }
        }
      },
      error: () => {
        this.error.set('Unable to delete product. Please try again.');
      }
    });
  }

  dismissGlobalError(): void {
    this.notification.clearGlobalError();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  clearSearch(): void {
  this.searchValue.set('');
  this.page.set(1);
  this.searchChanges.next('');
}
editProduct(product: Product): void {
  const selectedProduct: Product = {
    ...product,
    isLocal: product.isLocal ?? product.id > 194
  };

  this.router.navigate(
    ['/products', product.id, 'edit'],
    {
      state: {
        selectedProduct
      }
    }
  );
}

}
