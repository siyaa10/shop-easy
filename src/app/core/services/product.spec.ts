
import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProductService } from './product';
import { API_BASE_URL } from '../api.constants';
import { Product, ProductRequest } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const apiUrl = `${API_BASE_URL}/products`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all products with pagination', () => {
    const mockResponse = {
      products: [],
      total: 0,
      skip: 0,
      limit: 10
    };

    service.getProducts(10, 0).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      request => request.url === apiUrl
    );

    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('limit')).toBe('10');
    expect(req.request.params.get('skip')).toBe('0');

    req.flush(mockResponse);
  });

  it('should search products using the search term', () => {
    const mockResponse = {
      products: [],
      total: 0,
      skip: 0,
      limit: 10
    };

    service.getProducts(10, 0, 'phone').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      request => request.url === `${apiUrl}/search`
    );

    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('phone');

    req.flush(mockResponse);
  });

  it('should fetch products by category', () => {
    const mockResponse = {
      products: [],
      total: 0,
      skip: 0,
      limit: 10
    };

    service.getProducts(10, 0, '', 'beauty').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      request => request.url === `${apiUrl}/category/beauty`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockResponse);
  });

  it('should fetch product categories', () => {
    const mockCategories = [
      { slug: 'beauty', name: 'Beauty', url: 'https://dummyjson.com/products/category/beauty' }
    ];

    service.getCategories().subscribe(response => {
      expect(response).toEqual(mockCategories);
    });

    const req = httpMock.expectOne(`${apiUrl}/categories`);

    expect(req.request.method).toBe('GET');

    req.flush(mockCategories);
  });

  it('should fetch a product by ID', () => {
    const mockProduct = {
      id: 1,
      title: 'Test Product'
    } as Product;

    service.getProductById(1).subscribe(response => {
      expect(response).toEqual(mockProduct);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('GET');

    req.flush(mockProduct);
  });

  it('should add a new product', () => {
    const newProduct: ProductRequest = {
      title: 'Test Product',
      price: 100,
      category: 'beauty',
      description: 'Test description'
    };

    const mockResponse = {
      id: 195,
      ...newProduct
    } as Product;

    service.addProduct(newProduct).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/add`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProduct);

    req.flush(mockResponse);
  });

  it('should update an existing product', () => {
    const updatedProduct: ProductRequest = {
      title: 'Updated Product',
      price: 150,
      category: 'beauty',
      description: 'Updated description'
    };

    const mockResponse = {
      id: 1,
      ...updatedProduct
    } as Product;

    service.updateProduct(1, updatedProduct).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedProduct);

    req.flush(mockResponse);
  });

  it('should delete a product', () => {
    const mockResponse = {
      id: 1,
      isDeleted: true,
      deletedOn: '2026-11-26T00:00:00.000Z'
    };

    service.deleteProduct(1).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('DELETE');

    req.flush(mockResponse);
  });

  it('should call the server error endpoint', () => {
    service.testServerError().subscribe({
      error: error => {
        expect(error.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(`${API_BASE_URL}/http/500`);

    expect(req.request.method).toBe('GET');

    req.flush(
      { message: 'Internal Server Error' },
      { status: 500, statusText: 'Server Error' }
    );
  });
});
