export type CategorySlug = 'roupas' | 'sapatos';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  description: string;
  composition: string;
  care: string;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  featured: boolean;
  isNew: boolean;
  stock: number;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
  featured: boolean;
}

export type SortOrder = 'newest' | 'price-asc' | 'price-desc';

export interface ProductQueryFilters {
  category?: string;
  search?: string;
  sort?: SortOrder;
  featured?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: ProductColor;
  quantity: number;
  categoryLabel: string;
}

export interface CustomerCheckoutInfo {
  name: string;
  address: string;
  notes?: string;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
}

export interface ApiItemResponse<T> {
  data: T;
}

export interface AdminAuthStatus {
  configured: boolean;
  requiresSetup: boolean;
  envManaged: boolean;
}

export interface ProductFormPayload {
  name: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  description: string;
  composition?: string;
  care?: string;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  featured: boolean;
  isNew: boolean;
  stock: number;
}
