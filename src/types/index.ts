export type UserRole = 'ADMIN' | 'SELLER';

export type ProductStatus = 'DRAFT' | 'PUBLISHED';

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  discountedPrice: number | null;
  taxIncluded: boolean;
  discountStart: string | null;
  discountEnd: string | null;
  stockQuantity: number;
  unlimitedStock: boolean;
  stockStatus: StockStatus;
  status: ProductStatus;
  imageUrls: string[];
  tags: string[];
  colors: string[];
  isFeatured: boolean;
  salesCount: number;
  categoryId: string;
  category: Pick<Category, 'id' | 'name'>;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export type ProductSortField = 'createdAt' | 'name' | 'price' | 'salesCount' | 'stockQuantity';

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  status?: ProductStatus;
  stockStatus?: StockStatus;
  featured?: boolean;
  sortBy?: ProductSortField;
  sortOrder?: 'asc' | 'desc';
}

export interface ProductInput {
  name: string;
  description?: string | null;
  price: number;
  discountedPrice?: number | null;
  taxIncluded: boolean;
  discountStart?: string | null;
  discountEnd?: string | null;
  stockQuantity: number;
  unlimitedStock: boolean;
  stockStatus: StockStatus;
  status: ProductStatus;
  imageUrls: string[];
  tags: string[];
  colors: string[];
  isFeatured: boolean;
  categoryId: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface ApiErrorShape {
  statusCode: number;
  message: string;
  errors?: Record<string, string>;
}