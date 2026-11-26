
export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  thumbnail: string;
  images: string[];
  isLocal?: boolean;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface ProductCategory {
  slug: string;
  name: string;
  url: string;
}

export interface ProductRequest {
  title: string;
  price: number;
  category: string;
  description: string;
}

export interface DeleteProductResponse extends Product {
  isDeleted: boolean;
  deletedOn: string;
}
