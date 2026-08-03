import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { EmptyState, ErrorState, ListSkeleton } from '../ui/States';
import { productsService } from '../../services/products.service';
import { useAsync } from '../../hooks/useAsync';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { formatCurrency, toSku } from '../../utils/format';
import type { Paginated, Product } from '../../types';

/** GET /products?sortBy=salesCount&sortOrder=desc&limit=4[&search=…] */
export function TopProducts() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);

  const { data, error, isLoading, reload } = useAsync<Paginated<Product>>(
    () =>
    productsService.list({
      sortBy: 'salesCount',
      sortOrder: 'desc',
      limit: 4,
      search: debouncedSearch.trim() || undefined
    }),
    [debouncedSearch]
  );

  const products = data?.data ?? [];

  return (
    <Card className="flex h-full flex-col p-5" as="section" aria-labelledby="top-products-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="top-products-heading" className="text-base font-bold text-cyprus">
          Top Products
        </h2>
        <Link
          to="/products"
          className="text-sm font-semibold text-brandPurple transition hover:underline">
          
          All product
        </Link>
      </div>

      <div className="relative mt-4">
        <label htmlFor="top-products-search" className="sr-only">
          Search top products
        </label>
        <SearchIcon
          className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4 text-muted"
          aria-hidden />
        
        <input
          id="top-products-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search"
          className="h-11 w-full rounded-lg border border-[#E8EDED] bg-[#F8FAFA] pl-10 pr-3 text-sm text-cyprus placeholder:text-muted transition focus:border-ocean focus:bg-white focus:ring-2 focus:ring-ocean/20" />
        
      </div>

      <div className="mt-4 flex-1">
        {isLoading && <ListSkeleton rows={4} />}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} className="py-8" />}

        {!isLoading && !error && products.length === 0 &&
        <EmptyState
          title="No products found"
          description="Try a different search term."
          icon="search"
          className="py-8" />

        }

        {!isLoading && !error && products.length > 0 &&
        <ul className="divide-y divide-[#EDF1F1]">
            {products.map((product) =>
          <li key={product.id} className="flex items-center gap-3 py-3.5">
                <img
              src={product.imageUrls[0]}
              alt={product.name}
              className="h-11 w-11 shrink-0 rounded-lg border border-[#EDF1F1] bg-white object-contain p-1"
              loading="lazy" />
            
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-cyprus">{product.name}</p>
                  <p className="truncate text-xs text-muted">Item: {toSku(product.id)}</p>
                </div>
                <p className="shrink-0 text-sm font-bold text-cyprus">
                  {formatCurrency(product.discountedPrice ?? product.price)}
                </p>
              </li>
          )}
          </ul>
        }
      </div>
    </Card>);

}