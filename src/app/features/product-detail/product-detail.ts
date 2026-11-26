
import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss'
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);

  product = signal<Product | null>(null);
  loading = signal(true);
  notFound = signal(false);
  error = signal('');
  selectedImage = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    const navigationProduct = window.history.state?.selectedProduct as Product | undefined;

    if (navigationProduct && navigationProduct.id === id) {
      this.displayProduct(navigationProduct);
      return;
    }

    this.loadProduct(id);
  }

  displayProduct(product: Product): void {
    this.product.set(product);
    this.selectedImage.set(product.thumbnail || product.images?.[0] || '');
    this.loading.set(false);
  }

  loadProduct(id: number): void {
    this.loading.set(true);
    this.error.set('');
    this.notFound.set(false);

    this.productService.getProductById(id).subscribe({
      next: product => this.displayProduct(product),
      error: err => {
        this.loading.set(false);

        if (err.status === 404) {
          this.notFound.set(true);
        } else {
          this.error.set('Unable to load product. Please try again.');
        }
      }
    });
  }

  selectImage(image: string): void {
    this.selectedImage.set(image);
  }
}
