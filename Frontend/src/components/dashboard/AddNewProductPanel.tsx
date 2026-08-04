import React from 'react';
import Link from 'next/link';
import { ChevronRightIcon, PlusCircleIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { ErrorState, ListSkeleton, Skeleton } from '../ui/States';
import { CATEGORY_FALLBACK_IMAGE, CATEGORY_IMAGES } from '../../data/categoryImages';
import { productsService } from '../../services/products.service';
import { useCategories } from '../../hooks/useCategories';
import { useAsync } from '../../hooks/useAsync';
import { formatCurrency } from '../../utils/format';
import type { Paginated, Product } from '../../types';

/**
 * Quick-add panel: seeded categories from GET /categories and the newest
 * products from GET /products?sortBy=createdAt&sortOrder=desc&limit=3.
 */
export function AddNewProductPanel() {
  const { categories, isLoading: categoriesLoading } = useCategories();

  const { data, error, isLoading, reload } = useAsync<Paginated<Product>>(
    () => productsService.list({ sortBy: 'createdAt', sortOrder: 'desc', limit: 3 }),
    []
  );

  const products = data?.data ?? [];

  return (
    <Card className="flex h-full flex-col p-5" as="section" aria-labelledby="add-new-product-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="add-new-product-heading" className="text-base font-bold text-cyprus">
          Add New Product
        </h2>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brandPurple transition hover:underline">
          
          <PlusCircleIcon className="h-4 w-4" aria-hidden />
          Add New
        </Link>
      </div>

      {/* Categories */}
      <p className="mt-4 text-xs font-medium text-muted">Categories</p>
      <ul className="mt-2 space-y-3">
        {categoriesLoading &&
        Array.from({ length: 3 }).map((_, index) =>
        <li key={index}>
              <Skeleton className="h-[64px] rounded-card" />
            </li>
        )}

        {!categoriesLoading &&
        categories.slice(0, 3).map((category) =>
        <li key={category.id}>
              <Link
            href="/products"
            className="flex items-center gap-3 rounded-card border border-[#EDF1F1] bg-white p-2.5 transition hover:border-surf hover:bg-[#FBFDFC]">
            
                <img
              src={CATEGORY_IMAGES[category.name] ?? CATEGORY_FALLBACK_IMAGE}
              alt=""
              loading="lazy"
              className="h-10 w-10 shrink-0 rounded-lg border border-[#EDF1F1] object-cover" />
            
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-cyprus">
                  {category.name}
                </span>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
        )}
      </ul>

      <div className="mt-3 text-center">
        <Link href="/products" className="text-xs font-semibold text-brandPurple transition hover:underline">
          See more
        </Link>
      </div>

      {/* Newest products */}
      <p className="mt-5 text-xs font-medium text-muted">Product</p>
      <div className="mt-2 flex-1">
        {isLoading && <ListSkeleton rows={3} />}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} className="py-6" />}

        {!isLoading && !error &&
        <ul className="space-y-3">
            {products.map((product) =>
          <li
            key={product.id}
            className="flex items-center gap-3 rounded-card border border-[#EDF1F1] bg-white p-2.5">
            
                <img
              src={product.imageUrls[0]}
              alt={product.name}
              loading="lazy"
              className="h-10 w-10 shrink-0 rounded-lg border border-[#EDF1F1] bg-white object-contain p-1" />
            
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-cyprus">{product.name}</p>
                  <p className="text-xs font-semibold text-brandPurple">
                    {formatCurrency(product.discountedPrice ?? product.price)}
                  </p>
                </div>
                <Link
              href={`/products/${product.id}/edit`}
              aria-label={`Edit ${product.name}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ocean px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#43946A]">
              
                  <PlusCircleIcon className="h-3.5 w-3.5" aria-hidden />
                  Add
                </Link>
              </li>
          )}
          </ul>
        }
      </div>

      <div className="mt-3 text-center">
        <Link
          href="/products/new"
          className="text-xs font-semibold text-brandPurple transition hover:underline">
          
          See more
        </Link>
      </div>
    </Card>);

}
