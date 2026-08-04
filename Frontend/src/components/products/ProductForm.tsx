import React, { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircleIcon, CheckIcon, Loader2Icon, PlusIcon, SaveIcon, SendIcon, XIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { SearchInput } from '../ui/SearchInput';
import { ProductImageUploader } from './ProductImageUploader';
import { useCategories } from '../../hooks/useCategories';
import { formatCurrency, toDateInputValue } from '../../utils/format';
import { cn } from '../../utils/cn';
import type { Product, ProductInput, ProductStatus } from '../../types';

const COLOR_SWATCHES = [
{ value: '#DCEEDC', label: 'Soft green' },
{ value: '#F6DDE0', label: 'Soft pink' },
{ value: '#D6E4E5', label: 'Soft blue-grey' },
{ value: '#F6EFC0', label: 'Soft yellow' },
{ value: '#3F3F46', label: 'Dark grey' }];


const TAG_SUGGESTIONS = [
'phone',
'apple',
'audio',
'wireless',
'apparel',
'cotton',
'leather',
'kitchen',
'smart-home',
'fitness',
'wearable',
'desk',
'new-arrival',
'best-seller'];


const STOCK_OPTIONS: Array<{value: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';label: string;}> = [
{ value: 'IN_STOCK', label: 'In Stock' },
{ value: 'LOW_STOCK', label: 'Low Stock' },
{ value: 'OUT_OF_STOCK', label: 'Out of Stock' }];


const schema = z.
object({
  name: z.
  string().
  trim().
  min(2, 'Product name must be at least 2 characters.').
  max(120, 'Product name must be 120 characters or fewer.'),
  description: z.string().max(2000, 'Description must be 2000 characters or fewer.'),
  price: z.string().min(1, 'Product price is required.'),
  discountedPrice: z.string(),
  taxIncluded: z.boolean(),
  discountStart: z.string(),
  discountEnd: z.string(),
  stockQuantity: z.string(),
  unlimitedStock: z.boolean(),
  stockStatus: z.enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK']),
  isFeatured: z.boolean(),
  categoryId: z.string().min(1, 'Select a product category.'),
  tags: z.array(z.string()),
  colors: z.array(z.string()),
  imageUrls: z.array(z.string()).min(1, 'Add at least one product image.')
}).
superRefine((values, ctx) => {
  const price = Number(values.price);
  if (!Number.isFinite(price) || price <= 0) {
    ctx.addIssue({ code: 'custom', path: ['price'], message: 'Price must be greater than zero.' });
  }
  if (values.discountedPrice.trim()) {
    const discounted = Number(values.discountedPrice);
    if (!Number.isFinite(discounted) || discounted <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['discountedPrice'],
        message: 'Enter a valid discounted price.'
      });
    } else if (Number.isFinite(price) && discounted > price) {
      ctx.addIssue({
        code: 'custom',
        path: ['discountedPrice'],
        message: 'Discounted price cannot exceed the product price.'
      });
    }
  }
  if (!values.unlimitedStock) {
    const quantity = Number(values.stockQuantity);
    if (!Number.isFinite(quantity) || quantity < 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['stockQuantity'],
        message: 'Stock quantity must be zero or greater.'
      });
    }
  }
  if (values.discountStart && values.discountEnd && values.discountEnd < values.discountStart) {
    ctx.addIssue({
      code: 'custom',
      path: ['discountEnd'],
      message: 'End date cannot be earlier than the start date.'
    });
  }
});

type FormValues = z.infer<typeof schema>;

function toDefaults(product?: Product): FormValues {
  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    discountedPrice: product?.discountedPrice != null ? String(product.discountedPrice) : '',
    taxIncluded: product?.taxIncluded ?? true,
    discountStart: toDateInputValue(product?.discountStart),
    discountEnd: toDateInputValue(product?.discountEnd),
    stockQuantity: product ? String(product.stockQuantity) : '0',
    unlimitedStock: product?.unlimitedStock ?? false,
    stockStatus: product?.stockStatus ?? 'IN_STOCK',
    isFeatured: product?.isFeatured ?? false,
    categoryId: product?.categoryId ?? '',
    tags: product?.tags ?? [],
    colors: product?.colors ?? [],
    imageUrls: product?.imageUrls ?? []
  };
}

function toPayload(values: FormValues, status: ProductStatus): ProductInput {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    price: Number(values.price),
    discountedPrice: values.discountedPrice.trim() ? Number(values.discountedPrice) : null,
    taxIncluded: values.taxIncluded,
    discountStart: values.discountStart ? new Date(values.discountStart).toISOString() : null,
    discountEnd: values.discountEnd ? new Date(values.discountEnd).toISOString() : null,
    stockQuantity: values.unlimitedStock ? 0 : Number(values.stockQuantity),
    unlimitedStock: values.unlimitedStock,
    stockStatus: values.stockStatus,
    status,
    imageUrls: values.imageUrls,
    tags: values.tags,
    colors: values.colors,
    isFeatured: values.isFeatured,
    categoryId: values.categoryId
  };
}

interface ProductFormProps {
  mode: 'create' | 'edit';
  product?: Product;
  onSubmit: (input: ProductInput) => Promise<void>;
  apiError?: string | null;
}

const fieldClass =
'h-12 w-full rounded-lg border border-[#E8EDED] bg-[#F8FAFA] px-3.5 text-sm font-medium text-cyprus placeholder:font-normal placeholder:text-muted transition focus:border-ocean focus:bg-white focus:ring-2 focus:ring-ocean/20 disabled:cursor-not-allowed disabled:text-muted';
const labelClass = 'mb-1.5 block text-sm font-semibold text-cyprus';
const sectionTitleClass = 'text-lg font-extrabold text-cyprus';
const errorClass = 'mt-1.5 text-xs font-medium text-danger';

export function ProductForm({ mode, product, onSubmit, apiError }: ProductFormProps) {
  const { categories, isLoading: categoriesLoading, error: categoriesError } = useCategories();
  const [pendingAction, setPendingAction] = useState<'primary' | 'draft' | null>(null);
  const [lookup, setLookup] = useState('');
  const targetStatus = useRef<ProductStatus>(product?.status ?? 'DRAFT');

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty, isSubmitting, isSubmitSuccessful }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: toDefaults(product),
    mode: 'onBlur'
  });

  const unlimitedStock = watch('unlimitedStock');
  const description = watch('description');
  const tags = watch('tags');
  const colors = watch('colors');
  const price = Number(watch('price'));
  const discounted = Number(watch('discountedPrice'));
  const salePrice =
  Number.isFinite(discounted) && discounted > 0 && Number.isFinite(price) && discounted <= price ?
  discounted :
  null;

  useEffect(() => {
    if (!isDirty || isSubmitSuccessful) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty, isSubmitSuccessful]);

  const submit = handleSubmit(
    async (values) => {
      try {
        await onSubmit(toPayload(values, targetStatus.current));
      } finally {
        setPendingAction(null);
      }
    },
    () => setPendingAction(null)
  );

  const trigger = (action: 'primary' | 'draft') => {
    targetStatus.current =
    action === 'draft' ? 'DRAFT' : mode === 'edit' ? product?.status ?? 'PUBLISHED' : 'PUBLISHED';
    setPendingAction(action);
    void submit();
  };

  const addTag = (value: string) => {
    const tag = value.trim();
    if (!tag || tags.includes(tag)) return;
    setValue('tags', [...tags, tag], { shouldDirty: true });
  };

  const publishLabel = mode === 'edit' ? 'Update Product' : 'Publish Product';
  const busy = isSubmitting || pendingAction !== null;

  const actionButtons =
  <>
      <button
      type="button"
      onClick={() => trigger('draft')}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-4 py-2.5 text-sm font-bold text-cyprus transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-70">
      
        {pendingAction === 'draft' ?
      <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden /> :

      <SaveIcon className="h-4 w-4" aria-hidden />
      }
        Save to draft
      </button>
      <button
      type="button"
      onClick={() => trigger('primary')}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-lg bg-ocean px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#43946A] disabled:cursor-not-allowed disabled:opacity-70">
      
        {pendingAction === 'primary' ?
      <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden /> :

      <SendIcon className="h-4 w-4" aria-hidden />
      }
        {publishLabel}
      </button>
    </>;


  return (
    <form onSubmit={(event) => event.preventDefault()} noValidate>
      {/* ---------------- Page action bar ---------------- */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-cyprus">
          {mode === 'edit' ? 'Edit Product' : 'Add New Product'}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          {mode === 'create' &&
          <SearchInput
            id="product-lookup"
            label="Search an existing product for reference"
            placeholder="Search product for add"
            value={lookup}
            onChange={setLookup}
            className="hidden w-72 lg:block" />

          }
          <button
            type="button"
            onClick={() => trigger('primary')}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-ocean px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#43946A] disabled:cursor-not-allowed disabled:opacity-70">
            
            {pendingAction === 'primary' ?
            <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden /> :

            <SendIcon className="h-4 w-4" aria-hidden />
            }
            {publishLabel}
          </button>
          <button
            type="button"
            onClick={() => trigger('draft')}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-4 py-2.5 text-sm font-bold text-cyprus transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-70">
            
            {pendingAction === 'draft' ?
            <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden /> :

            <SaveIcon className="h-4 w-4" aria-hidden />
            }
            Save to draft
          </button>
          <button
            type="button"
            onClick={() => reset(toDefaults(product))}
            disabled={busy}
            aria-label={mode === 'edit' ? 'Reset changes' : 'Clear the form'}
            title={mode === 'edit' ? 'Reset changes' : 'Clear the form'}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2E7E7] bg-white text-cyprus transition hover:bg-aqua disabled:opacity-50">
            
            <PlusIcon className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      {apiError &&
      <div
        role="alert"
        className="mb-5 flex items-start gap-2 rounded-lg bg-[#FDECEC] px-4 py-3 text-sm font-medium text-[#C42B2B]">
        
          <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{apiError}</span>
        </div>
      }

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* ---------------- LEFT CARD ---------------- */}
        <Card className="p-6">
          {/* Basic Details */}
          <h3 className={sectionTitleClass}>Basic Details</h3>

          <div className="mt-4">
            <label htmlFor="name" className={labelClass}>
              Product Name <span className="text-danger">*</span>
            </label>
            <input
              id="name"
              type="text"
              placeholder="e.g. iPhone 15"
              aria-invalid={Boolean(errors.name)}
              className={fieldClass}
              {...register('name')} />
            
            {errors.name && <p className={errorClass}>{errors.name.message}</p>}
          </div>

          <div className="mt-4">
            <label htmlFor="description" className={labelClass}>
              Product Description
            </label>
            <textarea
              id="description"
              rows={5}
              placeholder="Describe the product, its materials and key selling points…"
              className="w-full rounded-lg border border-[#E8EDED] bg-[#F8FAFA] px-3.5 py-3 text-sm leading-relaxed text-cyprus placeholder:text-muted transition focus:border-ocean focus:bg-white focus:ring-2 focus:ring-ocean/20"
              {...register('description')} />
            
            <div className="mt-1.5 flex items-center justify-between">
              {errors.description ?
              <p className="text-xs font-medium text-danger">{errors.description.message}</p> :

              <span className="text-xs text-muted">Optional — helps shoppers decide.</span>
              }
              <span className="text-xs text-muted">{description.length}/2000</span>
            </div>
          </div>

          {/* Pricing */}
          <h3 className={cn(sectionTitleClass, 'mt-8')}>Pricing</h3>

          <div className="mt-4">
            <label htmlFor="price" className={labelClass}>
              Product Price <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-semibold text-muted">
                $
              </span>
              <input
                id="price"
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                placeholder="999.89"
                aria-invalid={Boolean(errors.price)}
                className={cn(fieldClass, 'pl-8 pr-20')}
                {...register('price')} />
              
              <span className="pointer-events-none absolute inset-y-0 right-2 my-2 flex items-center rounded-md border border-[#E8EDED] bg-white px-2.5 text-xs font-bold text-cyprus">
                USD
              </span>
            </div>
            {errors.price && <p className={errorClass}>{errors.price.message}</p>}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="discountedPrice" className={labelClass}>
                Discounted Price <span className="font-normal text-muted">(Optional)</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-2 my-2 flex w-7 items-center justify-center rounded-md border border-[#E8EDED] bg-white text-xs font-bold text-cyprus">
                  $
                </span>
                <input
                  id="discountedPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  placeholder="899.99"
                  aria-invalid={Boolean(errors.discountedPrice)}
                  className={cn(fieldClass, 'pl-11 pr-32')}
                  {...register('discountedPrice')} />
                
                {salePrice !== null &&
                <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-cyprus">
                    Sale= {formatCurrency(salePrice)}
                  </span>
                }
              </div>
              {errors.discountedPrice && <p className={errorClass}>{errors.discountedPrice.message}</p>}
            </div>

            <fieldset>
              <legend className={labelClass}>Tax Included</legend>
              <Controller
                control={control}
                name="taxIncluded"
                render={({ field }) =>
                <div className="flex flex-col gap-2 pt-1">
                    {[
                  { label: 'Yes', value: true },
                  { label: 'No', value: false }].
                  map((option) =>
                  <label
                    key={option.label}
                    className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-cyprus">
                    
                        <input
                      type="radio"
                      name="taxIncluded"
                      checked={field.value === option.value}
                      onChange={() => field.onChange(option.value)}
                      className="h-4 w-4 border-[#CBD5D5] text-brandPurple focus:ring-brandPurple/30" />
                    
                        <span className={field.value === option.value ? 'text-cyprus' : 'text-muted'}>
                          {option.label}
                        </span>
                      </label>
                  )}
                  </div>
                } />
              
            </fieldset>
          </div>

          <div className="mt-4">
            <p className={labelClass}>Expiration</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="discountStart" className="sr-only">
                  Discount start date
                </label>
                <input
                  id="discountStart"
                  type="date"
                  className={fieldClass}
                  {...register('discountStart')} />
                
              </div>
              <div>
                <label htmlFor="discountEnd" className="sr-only">
                  Discount end date
                </label>
                <input
                  id="discountEnd"
                  type="date"
                  aria-invalid={Boolean(errors.discountEnd)}
                  className={fieldClass}
                  {...register('discountEnd')} />
                
                {errors.discountEnd && <p className={errorClass}>{errors.discountEnd.message}</p>}
              </div>
            </div>
          </div>

          {/* Inventory */}
          <h3 className={cn(sectionTitleClass, 'mt-8')}>Inventory</h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stockQuantity" className={labelClass}>
                Stock Quantity
              </label>
              <input
                id="stockQuantity"
                type="number"
                min="0"
                step="1"
                disabled={unlimitedStock}
                placeholder={unlimitedStock ? 'Unlimited' : '25'}
                aria-invalid={Boolean(errors.stockQuantity)}
                className={fieldClass}
                {...register('stockQuantity')} />
              
              {errors.stockQuantity && <p className={errorClass}>{errors.stockQuantity.message}</p>}
            </div>

            <div>
              <label htmlFor="stockStatus" className={labelClass}>
                Stock Status
              </label>
              <select id="stockStatus" className={fieldClass} {...register('stockStatus')}>
                {STOCK_OPTIONS.map((option) =>
                <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                )}
              </select>
            </div>
          </div>

          <Controller
            control={control}
            name="unlimitedStock"
            render={({ field }) =>
            <button
              type="button"
              role="switch"
              aria-checked={field.value}
              onClick={() => field.onChange(!field.value)}
              className="mt-4 flex items-center gap-3 text-sm font-semibold text-cyprus">
              
                <span
                className={cn(
                  'flex h-7 w-12 items-center rounded-full p-1 transition',
                  field.value ? 'bg-ocean' : 'bg-[#DFE6E5]'
                )}>
                
                  <span
                  className={cn(
                    'h-5 w-5 rounded-full bg-white shadow-sm transition',
                    field.value && 'translate-x-5'
                  )} />
                
                </span>
                Unlimited
              </button>
            } />
          

          <Controller
            control={control}
            name="isFeatured"
            render={({ field }) =>
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-cyprus">
                <span className="relative flex h-5 w-5 items-center justify-center">
                  <input
                  type="checkbox"
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                  className="peer sr-only" />
                
                  <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-[5px] border transition peer-focus-visible:ring-2 peer-focus-visible:ring-brandPurple/40',
                    field.value ? 'border-ocean bg-ocean text-white' : 'border-[#CBD5D5] bg-white'
                  )}>
                  
                    {field.value && <CheckIcon className="h-3.5 w-3.5" aria-hidden />}
                  </span>
                </span>
                Highlight this product in a featured section.
              </label>
            } />
          

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#EDF1F1] pt-5">
            {actionButtons}
          </div>
        </Card>

        {/* ---------------- RIGHT CARD ---------------- */}
        <Card className="p-6">
          <h3 className={sectionTitleClass}>Upload Product Image</h3>
          <div className="mt-4">
            <Controller
              control={control}
              name="imageUrls"
              render={({ field }) =>
              <ProductImageUploader
                images={field.value}
                onChange={(images) => field.onChange(images)}
                error={errors.imageUrls?.message as string | undefined} />

              } />
            
          </div>

          <h3 className={cn(sectionTitleClass, 'mt-8')}>Categories</h3>

          <div className="mt-4">
            <label htmlFor="categoryId" className={labelClass}>
              Product Categories <span className="text-danger">*</span>
            </label>
            <select
              id="categoryId"
              disabled={categoriesLoading}
              aria-invalid={Boolean(errors.categoryId)}
              className={fieldClass}
              {...register('categoryId')}>
              
              <option value="">{categoriesLoading ? 'Loading categories…' : 'Select your product'}</option>
              {categories.map((category) =>
              <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              )}
            </select>
            {categoriesError &&
            <p className={errorClass}>Categories could not be loaded: {categoriesError}</p>
            }
            {errors.categoryId && <p className={errorClass}>{errors.categoryId.message}</p>}
          </div>

          <div className="mt-4">
            <label htmlFor="tagSelect" className={labelClass}>
              Product Tag
            </label>
            <select
              id="tagSelect"
              value=""
              onChange={(event) => {
                addTag(event.target.value);
                event.target.value = '';
              }}
              className={fieldClass}>
              
              <option value="">Select your product tag</option>
              {TAG_SUGGESTIONS.filter((tag) => !tags.includes(tag)).map((tag) =>
              <option key={tag} value={tag}>
                  {tag}
                </option>
              )}
            </select>

            {tags.length > 0 &&
            <ul className="mt-3 flex flex-wrap gap-2">
                {tags.map((tag) =>
              <li key={tag}>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-aqua px-2.5 py-1 text-xs font-semibold text-cyprus">
                      {tag}
                      <button
                    type="button"
                    onClick={() =>
                    setValue(
                      'tags',
                      tags.filter((item) => item !== tag),
                      { shouldDirty: true }
                    )
                    }
                    aria-label={`Remove tag ${tag}`}
                    className="rounded-full p-0.5 text-muted transition hover:text-danger">
                    
                        <XIcon className="h-3 w-3" aria-hidden />
                      </button>
                    </span>
                  </li>
              )}
              </ul>
            }
          </div>

          <fieldset className="mt-4">
            <legend className={labelClass}>Select your color</legend>
            <div className="flex flex-wrap gap-3">
              {COLOR_SWATCHES.map((swatch) => {
                const selected = colors.includes(swatch.value);
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    aria-pressed={selected}
                    aria-label={swatch.label}
                    title={swatch.label}
                    onClick={() =>
                    setValue(
                      'colors',
                      selected ?
                      colors.filter((color) => color !== swatch.value) :
                      [...colors, swatch.value],
                      { shouldDirty: true }
                    )
                    }
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-lg border transition',
                      selected ? 'border-ocean ring-2 ring-ocean/25' : 'border-[#EDF1F1] hover:border-surf'
                    )}
                    style={{ backgroundColor: swatch.value }}>
                    
                    {selected &&
                    <CheckIcon
                      className={cn(
                        'h-4 w-4',
                        swatch.value === '#3F3F46' ? 'text-white' : 'text-cyprus'
                      )}
                      aria-hidden />

                    }
                  </button>);

              })}
            </div>
          </fieldset>
        </Card>
      </div>
    </form>);

}