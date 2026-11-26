import { Component, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product';
import { Product, ProductCategory, ProductRequest } from '../../core/models/product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss'
})
export class ProductForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);

  categories = signal<ProductCategory[]>([]);
  loading = signal(false);
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  editingProduct = signal<Product | null>(null);

  productId: number | null = null;

  productForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    category: ['', Validators.required],
    description: ['']
  });

  get isEditMode(): boolean {
    return this.productId !== null;
  }

  ngOnInit(): void {
  const id = this.route.snapshot.paramMap.get('id');

  if (id) {
    this.productId = Number(id);

    const selectedProduct = window.history.state.selectedProduct as Product | undefined;

    if (selectedProduct && selectedProduct.id === this.productId) {
      this.editingProduct.set({
        ...selectedProduct,
        isLocal: selectedProduct.isLocal ?? selectedProduct.id > 194
      });

      this.productForm.patchValue({
        title: selectedProduct.title,
        price: selectedProduct.price,
        category: selectedProduct.category,
        description: selectedProduct.description
      });
    } else {
      this.loadProduct(this.productId);
    }
  }

  this.loadCategories();
}

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: categories => this.categories.set(categories),
      error: () => this.errorMessage.set('Unable to load categories.')
    });
  }

  loadProduct(id: number): void {
    this.loading.set(true);

    this.productService.getProductById(id).subscribe({
      next: product => {
        this.editingProduct.set(product);

        this.productForm.patchValue({
          title: product.title,
          price: product.price,
          category: product.category,
          description: product.description
        });

        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(
          error.status === 404
            ? 'Product not found.'
            : 'Unable to load product.'
        );
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid || this.saving()) {
      this.productForm.markAllAsTouched();
      return;
    }
    const request: ProductRequest = this.productForm.getRawValue();
console.log('Editing product:', this.editingProduct());
console.log('Is local product:', this.editingProduct()?.isLocal);
if (this.isEditMode && this.editingProduct()?.isLocal) {
  const updatedProduct: Product = {
    ...this.editingProduct()!,
    ...request
  };

  this.saving.set(false);

  this.router.navigate(['/products'], {
    state: {
      savedProduct: updatedProduct,
      action: 'edit'
    }
  });

  return;
}

    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request$ = this.isEditMode
      ? this.productService.updateProduct(this.productId!, request)
      : this.productService.addProduct(request);

    request$.subscribe({
      next: response => {
        const original = this.editingProduct();

        const savedProduct: Product = {
          ...original,
          ...response,
          ...request,
          isLocal: !this.isEditMode,
          id: response.id,
          thumbnail: original?.thumbnail ?? '',
          images: original?.images ?? [],
          discountPercentage: original?.discountPercentage ?? 0,
          rating: original?.rating ?? 0,
          stock: original?.stock ?? 0
        };

        this.saving.set(false);
        this.successMessage.set(
          this.isEditMode
            ? 'Product updated successfully!'
            : 'Product added successfully!'
        );

        this.router.navigate(['/products'], {
          state: {
            savedProduct,
            action: this.isEditMode ? 'edit' : 'add'
          }
        });
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Unable to save product. Please try again.');
      }
    });
  }
}