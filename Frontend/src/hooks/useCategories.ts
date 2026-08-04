import { categoriesService } from '../services/categories.service';
import { useAsync } from './useAsync';
import type { Category } from '../types';

/** GET /categories — alphabetical, seeded in the backend. */
export function useCategories() {
  const { data, error, isLoading, reload } = useAsync<Category[]>(() => categoriesService.list(), []);
  return { categories: data ?? [], error, isLoading, reload };
}