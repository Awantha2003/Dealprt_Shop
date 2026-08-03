import { api } from '../lib/apiClient';
import type { Paginated, Product, ProductInput, ProductQuery } from '../types';

export const productsService = {
  list: (query: ProductQuery = {}) =>
  api.get<Paginated<Product>>('/products', {
    query: {
      page: query.page,
      limit: query.limit,
      search: query.search,
      categoryId: query.categoryId,
      status: query.status,
      stockStatus: query.stockStatus,
      featured: query.featured,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder
    }
  }),

  topSelling: (limit = 5) =>
  api.get<Paginated<Product>>('/products', {
    query: { sortBy: 'salesCount', sortOrder: 'desc', limit, status: 'PUBLISHED' }
  }),

  getById: (id: string) => api.get<Product>(`/products/${id}`),

  create: (input: ProductInput) => api.post<Product>('/products', input),

  update: (id: string, input: Partial<ProductInput>) => api.patch<Product>(`/products/${id}`, input),

  remove: (id: string) => api.delete<{success: boolean;id: string;}>(`/products/${id}`)
};