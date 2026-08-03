import React, { useState } from 'react';
import { SlidersHorizontalIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { DetailsButton } from '../ui/StatCard';
import { Popover } from '../ui/Popover';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/States';
import { productsService } from '../../services/products.service';
import { useAsync } from '../../hooks/useAsync';
import { formatCurrency, formatNumber } from '../../utils/format';
import { cn } from '../../utils/cn';
import type { Paginated, Product, StockStatus } from '../../types';

const FILTERS: Array<{label: string;value: StockStatus | 'ALL';}> = [
{ label: 'All stock levels', value: 'ALL' },
{ label: 'In stock', value: 'IN_STOCK' },
{ label: 'Low stock', value: 'LOW_STOCK' },
{ label: 'Out of stock', value: 'OUT_OF_STOCK' }];


const thClass = 'px-5 py-3.5 text-xs font-bold uppercase tracking-wide text-cyprus';

/** GET /products?sortBy=salesCount&sortOrder=desc&limit=4[&stockStatus=…] */
export function BestSellingProducts() {
  const [filter, setFilter] = useState<StockStatus | 'ALL'>('ALL');

  const { data, error, isLoading, reload } = useAsync<Paginated<Product>>(
    () =>
    productsService.list({
      sortBy: 'salesCount',
      sortOrder: 'desc',
      limit: 4,
      stockStatus: filter === 'ALL' ? undefined : filter
    }),
    [filter]
  );

  const products = data?.data ?? [];

  return (
    <Card className="flex h-full flex-col p-5" as="section" aria-labelledby="best-selling-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="best-selling-heading" className="text-base font-bold text-cyprus">
          Best selling product
        </h2>

        <Popover
          trigger={({ open, toggle }) =>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            className="inline-flex items-center gap-2 rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#43946A]">
            
              Filter
              <SlidersHorizontalIcon className="h-4 w-4" aria-hidden />
            </button>
          }
          panelClassName="w-52 p-2">
          
          {({ close }) =>
          <div role="menu" className="space-y-1">
              {FILTERS.map((option) =>
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={filter === option.value}
              onClick={() => {
                setFilter(option.value);
                close();
              }}
              className={cn(
                'w-full rounded-lg px-3 py-2 text-left text-sm font-semibold transition',
                filter === option.value ?
                'bg-aqua text-cyprus' :
                'text-muted hover:bg-aqua hover:text-cyprus'
              )}>
              
                  {option.label}
                </button>
            )}
            </div>
          }
        </Popover>
      </div>

      <div className="mt-4 flex-1">
        {isLoading && <TableSkeleton rows={4} columns={4} />}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

        {!isLoading && !error && products.length === 0 &&
        <EmptyState
          title="Nothing to rank yet"
          description="No products match this stock filter."
          icon="search" />

        }

        {!isLoading && !error && products.length > 0 &&
        <div className="dp-scroll overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-left text-sm">
              <thead>
                <tr className="bg-aqua">
                  <th scope="col" className={cn(thClass, 'rounded-l-lg')}>Product</th>
                  <th scope="col" className={thClass}>Total Order</th>
                  <th scope="col" className={thClass}>Status</th>
                  <th scope="col" className={cn(thClass, 'rounded-r-lg')}>Price</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                const outOfStock = product.stockStatus === 'OUT_OF_STOCK';
                return (
                  <tr key={product.id} className="transition hover:bg-[#FAFCFB]">
                      <td className="border-b border-[#EDF1F1] px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                          src={product.imageUrls[0]}
                          alt={product.name}
                          className="h-9 w-9 shrink-0 rounded-lg border border-[#EDF1F1] bg-white object-contain p-1"
                          loading="lazy" />
                        
                          <span className="truncate font-semibold text-cyprus">{product.name}</span>
                        </div>
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-4 text-muted">
                        {formatNumber(product.salesCount)}
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-4">
                        <span
                        className={cn(
                          'inline-flex items-center gap-2 text-sm font-semibold',
                          outOfStock ? 'text-danger' : 'text-success'
                        )}>
                        
                          <span
                          className={cn('h-2 w-2 rounded-full', outOfStock ? 'bg-danger' : 'bg-success')}
                          aria-hidden />
                        
                          {outOfStock ? 'Stock out' : 'Stock'}
                        </span>
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-4 font-semibold text-cyprus">
                        {formatCurrency(product.discountedPrice ?? product.price)}
                      </td>
                    </tr>);

              })}
              </tbody>
            </table>
          </div>
        }
      </div>

      <div className="mt-5 flex justify-end">
        <DetailsButton />
      </div>
    </Card>);

}