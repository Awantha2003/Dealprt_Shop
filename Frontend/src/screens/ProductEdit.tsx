import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2Icon } from 'lucide-react';
import { ProductForm } from '../components/products/ProductForm';
import { Card } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/States';
import { productsService } from '../services/products.service';
import { useAsync } from '../hooks/useAsync';
import { ApiError } from '../lib/apiClient';
import type { Product, ProductInput } from '../types';

export function ProductEditPage() {
  const id = useParams<{id: string;}>()?.id ?? '';
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const { data: product, error, statusCode, isLoading, reload } = useAsync<Product>(
    () => productsService.getById(id),
    [id]
  );

  const handleSubmit = async (input: ProductInput) => {
    setApiError(null);
    try {
      const updated = await productsService.update(id, input);
      toast.success(`“${updated.name}” has been updated.`);
      router.push('/products');
    } catch (caught) {
      const message =
      caught instanceof ApiError ?
      caught.message :
      'Unable to reach the API. Please try again in a moment.';
      setApiError(message);
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <Card className="flex items-center justify-center gap-3 p-16 text-sm font-semibold text-muted">
        <Loader2Icon className="h-5 w-5 animate-spin text-ocean" aria-hidden />
        Loading product…
      </Card>);

  }

  if (statusCode === 404) {
    return (
      <Card>
        <EmptyState
          title="Product not found"
          description="This product may have been deleted. Head back to the product list to pick another one."
          icon="search"
          action={
          <Link
            href="/products"
            className="inline-flex items-center rounded-lg bg-ocean px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#43946A]">
            
              Back to Product List
            </Link>
          } />
        
      </Card>);

  }

  if (error || !product) {
    return (
      <Card>
        <ErrorState message={error ?? 'The product could not be loaded.'} onRetry={reload} />
      </Card>);

  }

  return <ProductForm mode="edit" product={product} onSubmit={handleSubmit} apiError={apiError} />;
}

export default ProductEditPage;
