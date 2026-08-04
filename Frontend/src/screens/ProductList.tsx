import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowDownUpIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusCircleIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  StarIcon,
  Trash2Icon } from
'lucide-react';
import { Card } from '../components/ui/Card';
import { SearchInput } from '../components/ui/SearchInput';
import { Pagination } from '../components/ui/Pagination';
import { Popover } from '../components/ui/Popover';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/States';
import { CategoryStrip } from '../components/products/CategoryStrip';
import { productsService } from '../services/products.service';
import { useCategories } from '../hooks/useCategories';
import { useAsync } from '../hooks/useAsync';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { ApiError } from '../lib/apiClient';
import { cn } from '../utils/cn';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  PRODUCT_STATUS_LABEL,
  toSku } from
'../utils/format';
import type {
  Paginated,
  Product,
  ProductQuery,
  ProductSortField,
  ProductStatus,
  StockStatus } from
'../types';

type TabKey = 'ALL' | 'PUBLISHED' | 'DRAFT' | 'FEATURED' | 'OUT_OF_STOCK';

const TABS: Array<{key: TabKey;label: string;}> = [
{ key: 'ALL', label: 'All Product' },
{ key: 'PUBLISHED', label: 'Published' },
{ key: 'DRAFT', label: 'Draft' },
{ key: 'FEATURED', label: 'Featured Products' },
{ key: 'OUT_OF_STOCK', label: 'Out of Stock' }];


const SORTS: Array<{value: string;label: string;sortBy: ProductSortField;sortOrder: 'asc' | 'desc';}> = [
{ value: 'newest', label: 'Newest first', sortBy: 'createdAt', sortOrder: 'desc' },
{ value: 'oldest', label: 'Oldest first', sortBy: 'createdAt', sortOrder: 'asc' },
{ value: 'name', label: 'Name A–Z', sortBy: 'name', sortOrder: 'asc' },
{ value: 'priceHigh', label: 'Price high to low', sortBy: 'price', sortOrder: 'desc' },
{ value: 'priceLow', label: 'Price low to high', sortBy: 'price', sortOrder: 'asc' },
{ value: 'sales', label: 'Best selling', sortBy: 'salesCount', sortOrder: 'desc' }];


const PAGE_SIZE = 10;

const selectClass =
'h-10 w-full rounded-lg border border-[#E2E7E7] bg-white px-3 text-sm font-medium text-cyprus transition focus:border-ocean focus:ring-2 focus:ring-ocean/20';
const iconButtonClass =
'flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E7E7] bg-white text-muted transition hover:bg-aqua hover:text-cyprus';
const thClass = 'px-5 py-3.5 text-xs font-bold uppercase tracking-wide text-cyprus';

const STOCK_PRESENTATION: Record<StockStatus, { label: string; dot: string; text: string }> = {
  IN_STOCK: { label: 'In stock', dot: 'bg-[#28A764]', text: 'text-[#247A4C]' },
  LOW_STOCK: { label: 'Low stock', dot: 'bg-[#E5AC12]', text: 'text-[#8A6A0A]' },
  OUT_OF_STOCK: { label: 'Out of stock', dot: 'bg-[#E15252]', text: 'text-[#B93838]' }
};

function tabFilters(tab: TabKey): Partial<ProductQuery> {
  switch (tab) {
    case 'PUBLISHED':
      return { status: 'PUBLISHED' };
    case 'DRAFT':
      return { status: 'DRAFT' };
    case 'FEATURED':
      return { featured: true };
    case 'OUT_OF_STOCK':
      return { stockStatus: 'OUT_OF_STOCK' };
    default:
      return {};
  }
}

export function ProductListPage() {
  const router = useRouter();
  const { categories, isLoading: categoriesLoading } = useCategories();

  const [tab, setTab] = useState<TabKey>('ALL');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<'' | ProductStatus>('');
  const [stockStatus, setStockStatus] = useState<'' | StockStatus>('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 400);
  const activeSort = SORTS.find((option) => option.value === sort) ?? SORTS[0];

  useEffect(() => {
    setPage(1);
  }, [tab, debouncedSearch, categoryId, status, stockStatus, sort]);

  const query = useMemo<ProductQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      categoryId: categoryId || undefined,
      sortBy: activeSort.sortBy,
      sortOrder: activeSort.sortOrder,
      ...tabFilters(tab),
      ...(status ? { status } : {}),
      ...(stockStatus ? { stockStatus } : {})
    }),
    [page, debouncedSearch, categoryId, status, stockStatus, activeSort, tab]
  );

  const { data, error, isLoading, reload } = useAsync<Paginated<Product>>(
    () => productsService.list(query),
    [JSON.stringify(query)]
  );

  const products = data?.data ?? [];
  const meta = data?.meta;
  const activeFilterCount = [categoryId, status, stockStatus].filter(Boolean).length;
  const hasFilters = Boolean(debouncedSearch || activeFilterCount || tab !== 'ALL');
  const selectedCategoryName = categories.find((category) => category.id === categoryId)?.name;

  const allSelected = products.length > 0 && products.every((product) => selected.includes(product.id));

  const toggleAll = () => setSelected(allSelected ? [] : products.map((product) => product.id));

  const toggleOne = (id: string) =>
  setSelected((current) =>
  current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  );

  const resetFilters = () => {
    setTab('ALL');
    setSearch('');
    setCategoryId('');
    setStatus('');
    setStockStatus('');
    setSort('newest');
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await productsService.remove(pendingDelete.id);
      toast.success(`“${pendingDelete.name}” has been deleted.`);
      setSelected((current) => current.filter((id) => id !== pendingDelete.id));
      setPendingDelete(null);
      reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : 'The product could not be deleted. Please retry.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {/* ---------------- Discover header ---------------- */}
      <div className="mb-4 flex items-center justify-between gap-3 md:mb-5">
        <h2 className="text-lg font-extrabold text-cyprus">Discover</h2>
        <div className="flex items-center gap-2">
          <Link
            href="/products/new"
            className="hidden items-center gap-2 rounded-lg bg-ocean px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#43946A] sm:inline-flex">
            
            <PlusCircleIcon className="h-4.5 w-4.5" aria-hidden />
            Add Product
          </Link>

          <Popover
            trigger={({ open, toggle }) =>
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-haspopup="menu"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-3 py-2.5 text-sm font-bold text-cyprus transition hover:bg-aqua sm:px-4">
              
                More Action
                <MoreHorizontalIcon className="h-4 w-4" aria-hidden />
              </button>
            }
            panelClassName="w-56 p-2">
            
            {({ close }) =>
            <div role="menu" className="space-y-1">
                <button
                type="button"
                role="menuitem"
                onClick={() => {
                  reload();
                  close();
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-cyprus transition hover:bg-aqua">
                
                  Refresh list
                </button>
                <button
                type="button"
                role="menuitem"
                onClick={() => {
                  resetFilters();
                  close();
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-cyprus transition hover:bg-aqua">
                
                  Clear all filters
                </button>
                <Link
                href="/products/new"
                role="menuitem"
                onClick={close}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-cyprus transition hover:bg-aqua">
                
                  Add a new product
                </Link>
              </div>
            }
          </Popover>
        </div>
      </div>

      <div className="mb-5">
        <CategoryStrip
          categories={categories}
          isLoading={categoriesLoading}
          selectedId={categoryId}
          onSelect={setCategoryId} />
        
      </div>

      {/* ---------------- Product management card ---------------- */}
      <Card as="section" aria-labelledby="product-list-heading">
        <h2 id="product-list-heading" className="sr-only">
          Product List
        </h2>

        <div className="flex flex-col gap-3 px-3 pt-3 sm:px-5 sm:pt-5 lg:flex-row lg:flex-wrap lg:items-center">
          <div
            className="status-tabs flex w-full max-w-full gap-1 overflow-x-auto rounded-xl bg-aqua p-1 lg:w-auto"
            role="tablist"
            aria-label="Product status">
            
            {TABS.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.key)}
                  className={cn(
                    'shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold transition',
                    active ? 'bg-white text-cyprus shadow-sm' : 'text-muted hover:text-cyprus'
                  )}>
                  
                  {item.label}
                  {active && meta &&
                  <span className="ml-1.5 font-bold text-ocean">({formatNumber(meta.total)})</span>
                  }
                </button>);

            })}
          </div>

          <div className="flex w-full items-center gap-2 lg:ml-auto lg:w-auto">
            <SearchInput
              id="product-search"
              label="Search products by name"
              placeholder="Search your product"
              value={search}
              onChange={setSearch}
              className="min-w-0 flex-1 lg:w-full lg:min-w-[220px] lg:max-w-xs" />
            

            {/* Filters */}
            <Popover
              trigger={({ open, toggle }) =>
              <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-label="Filter products"
                title="Filter products"
                className={cn(
                  iconButtonClass,
                  'relative',
                  (open || activeFilterCount > 0) && 'border-ocean text-ocean'
                )}>
                
                  <SlidersHorizontalIcon className="h-4.5 w-4.5" aria-hidden />
                  {activeFilterCount > 0 &&
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-ocean text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                }
                </button>
              }
              panelClassName="w-72">
              
              {() =>
              <div className="space-y-4">
                  <p className="text-sm font-bold text-cyprus">Filter products</p>

                  <div>
                    <label htmlFor="filter-category" className="mb-1.5 block text-xs font-semibold text-cyprus">
                      Category
                    </label>
                    <select
                    id="filter-category"
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    className={selectClass}>
                    
                      <option value="">All categories</option>
                      {categories.map((category) =>
                    <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                    )}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="filter-status" className="mb-1.5 block text-xs font-semibold text-cyprus">
                      Product status
                    </label>
                    <select
                    id="filter-status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as '' | ProductStatus)}
                    className={selectClass}>
                    
                      <option value="">Any status</option>
                      <option value="PUBLISHED">Published</option>
                      <option value="DRAFT">Draft</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="filter-stock" className="mb-1.5 block text-xs font-semibold text-cyprus">
                      Stock status
                    </label>
                    <select
                    id="filter-stock"
                    value={stockStatus}
                    onChange={(event) => setStockStatus(event.target.value as '' | StockStatus)}
                    className={selectClass}>
                    
                      <option value="">Any stock level</option>
                      <option value="IN_STOCK">In Stock</option>
                      <option value="LOW_STOCK">Low Stock</option>
                      <option value="OUT_OF_STOCK">Out of Stock</option>
                    </select>
                  </div>

                  <button
                  type="button"
                  onClick={() => {
                    setCategoryId('');
                    setStatus('');
                    setStockStatus('');
                  }}
                  className="w-full rounded-lg border border-[#E2E7E7] bg-white py-2 text-sm font-semibold text-cyprus transition hover:bg-aqua">
                  
                    Reset filters
                  </button>
                </div>
              }
            </Popover>

            {/* Sort */}
            <Popover
              trigger={({ open, toggle }) =>
              <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-label="Sort products"
                title="Sort products"
                className={cn(iconButtonClass, open && 'border-ocean text-ocean')}>
                
                  <ArrowDownUpIcon className="h-4.5 w-4.5" aria-hidden />
                </button>
              }
              panelClassName="w-56 p-2">
              
              {({ close }) =>
              <div role="menu" className="space-y-1">
                  {SORTS.map((option) =>
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={sort === option.value}
                  onClick={() => {
                    setSort(option.value);
                    close();
                  }}
                  className={cn(
                    'w-full rounded-lg px-3 py-2 text-left text-sm font-semibold transition',
                    sort === option.value ?
                    'bg-aqua text-cyprus' :
                    'text-muted hover:bg-aqua hover:text-cyprus'
                  )}>
                  
                      {option.label}
                    </button>
                )}
                </div>
              }
            </Popover>

            <Link
              href="/products/new"
              aria-label="Add product"
              title="Add product"
              className={iconButtonClass}>
              
              <PlusIcon className="h-4.5 w-4.5" aria-hidden />
            </Link>
          </div>
        </div>

        {(selectedCategoryName || activeFilterCount > 0) &&
        <p className="px-5 pt-3 text-xs font-semibold text-muted" aria-live="polite">
            {selectedCategoryName ? `Category: ${selectedCategoryName}` : 'Filters applied'}
            {meta ? ` · ${formatNumber(meta.total)} results` : ''}
          </p>
        }

        <div className="p-3 sm:p-5">
          {isLoading && <TableSkeleton rows={8} columns={7} />}

          {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

          {!isLoading && !error && products.length === 0 && hasFilters &&
          <EmptyState
            title="No products match your filters"
            description="Try a different search term, or clear the filters to see the whole catalogue."
            icon="search"
            action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-[#E2E7E7] bg-white px-4 py-2.5 text-sm font-semibold text-cyprus transition hover:bg-aqua">
              
                  Clear filters
                </button>
            } />

          }

          {!isLoading && !error && products.length === 0 && !hasFilters &&
          <EmptyState
            title="No products yet"
            description="Create your first product to start building the DEALPORT catalogue."
            action={
            <Link
              href="/products/new"
              className="inline-flex items-center gap-2 rounded-lg bg-ocean px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#43946A]">
              
                  <PlusIcon className="h-4 w-4" aria-hidden />
                  Add Product
                </Link>
            } />

          }

          {!isLoading && !error && products.length > 0 &&
          <div className="dp-scroll overflow-x-auto max-md:overflow-visible">
              <table className="product-table w-full min-w-[1040px] border-separate border-spacing-0 text-left text-sm max-md:min-w-0">
                <thead>
                  <tr className="bg-aqua">
                    <th scope="col" className={cn(thClass, 'w-12 rounded-l-lg')}>
                      <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Select all products on this page"
                      className="h-4 w-4 rounded border-[#CBD5D5] text-ocean focus:ring-ocean/30" />
                    
                    </th>
                    <th scope="col" className={cn(thClass, 'w-14')}>No.</th>
                    <th scope="col" className={thClass}>Product</th>
                    <th scope="col" className={thClass}>Category</th>
                    <th scope="col" className={thClass}>Price</th>
                    <th scope="col" className={thClass}>Stock</th>
                    <th scope="col" className={thClass}>Status</th>
                    <th scope="col" className={thClass}>Created Date</th>
                    <th scope="col" className={thClass}>Order</th>
                    <th scope="col" className={cn(thClass, 'rounded-r-lg text-right')}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, index) =>
                <tr key={product.id} className="border-b border-[#EDF1F1] transition hover:bg-[#FAFCFB]">
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5">
                        <input
                      type="checkbox"
                      checked={selected.includes(product.id)}
                      onChange={() => toggleOne(product.id)}
                      aria-label={`Select ${product.name}`}
                      className="h-4 w-4 rounded border-[#CBD5D5] text-ocean focus:ring-ocean/30" />
                    
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5 text-muted">
                        {meta ? (meta.page - 1) * meta.limit + index + 1 : index + 1}
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                        src={product.imageUrls[0]}
                        alt={product.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-[#EDF1F1] bg-white object-contain p-1"
                        loading="lazy" />
                      
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-cyprus">{product.name}</p>
                            <p className="truncate text-xs text-muted">{toSku(product.id)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5 text-muted">
                        {product.category.name}
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5 font-semibold text-cyprus">
                        {formatCurrency(product.discountedPrice ?? product.price)}
                        {product.discountedPrice != null &&
                    <span className="ml-1.5 text-xs font-normal text-muted line-through">
                            {formatCurrency(product.price)}
                          </span>
                    }
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5">
                        <div className="min-w-[92px]">
                          <p className="font-bold tabular-nums text-cyprus">
                            {product.unlimitedStock ? 'Unlimited' : formatNumber(product.stockQuantity)}
                            {!product.unlimitedStock && <span className="ml-1 text-[11px] font-medium text-muted">units</span>}
                          </p>
                          <p className={cn('mt-1 flex items-center gap-1.5 text-[11px] font-semibold', STOCK_PRESENTATION[product.stockStatus].text)}>
                            <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', STOCK_PRESENTATION[product.stockStatus].dot)} />
                            {STOCK_PRESENTATION[product.stockStatus].label}
                          </p>
                        </div>
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5">
                        <div className="flex min-w-[112px] flex-col items-start gap-1.5">
                          <StatusBadge
                        label={PRODUCT_STATUS_LABEL[product.status]}
                        tone={product.status === 'PUBLISHED' ? 'success' : 'pending'}
                        className="px-2.5 py-1" />
                      
                          {product.isFeatured &&
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brandPurple">
                            <StarIcon className="h-3 w-3 fill-current" aria-hidden />
                            Featured
                          </span>
                      }
                        </div>
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5 text-muted">
                        {formatDate(product.createdAt)}
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5 font-semibold text-cyprus">
                        {formatNumber(product.salesCount)}
                      </td>
                      <td className="border-b border-[#EDF1F1] px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                        type="button"
                        onClick={() => router.push(`/products/${product.id}/edit`)}
                        aria-label={`Edit ${product.name}`}
                        title="Edit product"
                        className="rounded-md p-2 text-muted transition hover:bg-aqua hover:text-ocean">
                        
                            <PencilIcon className="h-4 w-4" aria-hidden />
                          </button>
                          <button
                        type="button"
                        onClick={() => setPendingDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        title="Delete product"
                        className="rounded-md p-2 text-muted transition hover:bg-[#FDECEC] hover:text-danger">
                        
                            <Trash2Icon className="h-4 w-4" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
          }

          {meta && meta.totalPages > 1 && !isLoading && !error &&
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
            className="mt-5" />

          }

          {selected.length > 0 &&
          <p className="mt-4 text-xs font-semibold text-muted" aria-live="polite">
              {selected.length} product{selected.length > 1 ? 's' : ''} selected on this page.
            </p>
          }
        </div>
      </Card>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this product?"
        description={
        <>
            <strong className="font-semibold text-cyprus">{pendingDelete?.name}</strong> will be permanently
            removed from the catalogue. This action cannot be undone.
          </>
        }
        confirmLabel="Delete product"
        isSubmitting={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)} />
      
    </>);

}

export default ProductListPage;
