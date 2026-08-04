import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ProductForm } from '../components/products/ProductForm';
import { productsService } from '../services/products.service';
import { ApiError } from '../lib/apiClient';
import type { ProductInput } from '../types';

export function ProductNewPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const handleSubmit = async (input: ProductInput) => {
    setApiError(null);
    try {
      const created = await productsService.create(input);
      toast.success(
        created.status === 'PUBLISHED' ?
        `“${created.name}” has been published.` :
        `“${created.name}” has been saved as a draft.`
      );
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

  return <ProductForm mode="create" onSubmit={handleSubmit} apiError={apiError} />;
}

export default ProductNewPage;
