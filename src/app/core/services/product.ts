
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../api.constants';
import {
  Product,
  ProductListResponse,
  ProductCategory,
  ProductRequest,
  DeleteProductResponse
} from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);
  private readonly apiUrl = `${API_BASE_URL}/products`;

  getProducts(
    limit: number = 10,
    skip: number = 0,
    search: string = '',
    category: string = ''
  ): Observable<ProductListResponse> {

    let params = new HttpParams()
      .set('limit', limit)
      .set('skip', skip);

    if (search.trim()) {
      params = params.set('q', search.trim());

      return this.http.get<ProductListResponse>(
        `${this.apiUrl}/search`,
        { params }
      );
    }

    if (category) {
      return this.http.get<ProductListResponse>(
        `${this.apiUrl}/category/${encodeURIComponent(category)}`,
        { params }
      );
    }

    return this.http.get<ProductListResponse>(
      this.apiUrl,
      { params }
    );
  }

  getCategories(): Observable<ProductCategory[]> {
    return this.http.get<ProductCategory[]>(
      `${this.apiUrl}/categories`
    );
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  addProduct(product: ProductRequest): Observable<Product> {
    return this.http.post<Product>(
      `${this.apiUrl}/add`,
      product
    );
  }

  updateProduct(id: number, product: ProductRequest): Observable<Product> {
    return this.http.put<Product>(
      `${this.apiUrl}/${id}`,
      product
    );
  }

  deleteProduct(id: number): Observable<DeleteProductResponse> {
    return this.http.delete<DeleteProductResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  testServerError(): Observable<unknown> {
    return this.http.get<unknown>(`${API_BASE_URL}/http/500`);
  }
}
