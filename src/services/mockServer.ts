import type { Paginated, Product, ProductInput, ProductStatus, StockStatus } from '../types';
import { seedAdmin, seedCategories, seedProducts } from '../data/seed';
import { PRODUCTS_STORAGE_KEY } from '../lib/config';

/**
 * In-memory stand-in for the NestJS API documented in the README.
 * It implements the exact same routes, query parameters, status codes and
 * response envelopes, so `USE_MOCK_API = false` swaps in the real backend
 * without touching a single component.
 */

interface MockRequest {
  method: string;
  path: string;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  token?: string | null;
}

interface MockResponse {
  status: number;
  data: unknown;
}

const LATENCY = 380;
const TOKEN_PREFIX = 'dealport.jwt.';

let products: Product[] = load();

function load(): Product[] {
  try {
    const raw = window.localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Product[];
  } catch {

    /* ignore */}
  return seedProducts.map((p) => ({ ...p }));
}

function persist(): void {
  try {
    window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {

    /* ignore */}
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const ok = (data: unknown, status = 200): MockResponse => ({ status, data });
const fail = (status: number, message: string): MockResponse => ({ status, data: { message, statusCode: status } });

function requireAuth(token?: string | null): MockResponse | null {
  if (!token || !token.startsWith(TOKEN_PREFIX)) {
    return fail(401, 'Unauthorized. Please sign in again.');
  }
  return null;
}

function num(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function deriveStockStatus(input: Partial<ProductInput>): StockStatus {
  if (input.unlimitedStock) return 'IN_STOCK';
  if (input.stockStatus) return input.stockStatus;
  const qty = input.stockQuantity ?? 0;
  if (qty <= 0) return 'OUT_OF_STOCK';
  if (qty <= 10) return 'LOW_STOCK';
  return 'IN_STOCK';
}

function validateProduct(body: Partial<ProductInput>, partial: boolean): string | null {
  if (!partial || body.name !== undefined) {
    if (!body.name || body.name.trim().length < 2) return 'Product name must be at least 2 characters.';
    if (body.name.trim().length > 120) return 'Product name must be 120 characters or fewer.';
  }
  if (!partial || body.price !== undefined) {
    if (typeof body.price !== 'number' || body.price <= 0) return 'Price must be greater than zero.';
  }
  if (body.discountedPrice != null && body.price != null && body.discountedPrice > body.price) {
    return 'Discounted price cannot exceed the product price.';
  }
  if (body.stockQuantity != null && body.stockQuantity < 0) {
    return 'Stock quantity cannot be negative.';
  }
  if (body.discountStart && body.discountEnd && body.discountEnd < body.discountStart) {
    return 'Discount end date cannot be earlier than the start date.';
  }
  if (!partial || body.categoryId !== undefined) {
    if (!body.categoryId || !seedCategories.some((c) => c.id === body.categoryId)) {
      return 'A valid product category is required.';
    }
  }
  if (body.status && body.status !== 'DRAFT' && body.status !== 'PUBLISHED') {
    return 'Status must be DRAFT or PUBLISHED.';
  }
  return null;
}

function listProducts(query: MockRequest['query'] = {}): Paginated<Product> {
  const page = num(query.page, 1);
  const limit = num(query.limit, 10);
  const search = String(query.search ?? '').trim().toLowerCase();

  let rows = [...products];

  if (search) rows = rows.filter((p) => p.name.toLowerCase().includes(search));
  if (query.categoryId) rows = rows.filter((p) => p.categoryId === query.categoryId);
  if (query.status) rows = rows.filter((p) => p.status === query.status as ProductStatus);
  if (query.stockStatus) rows = rows.filter((p) => p.stockStatus === query.stockStatus as StockStatus);
  if (query.featured !== undefined && query.featured !== null && query.featured !== '') {
    const wanted = String(query.featured) === 'true';
    rows = rows.filter((p) => p.isFeatured === wanted);
  }

  const sortBy = query.sortBy as keyof Product || 'createdAt';
  const dir = String(query.sortOrder ?? 'desc') === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    const av = a[sortBy];
    const bv = b[sortBy];
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    data: rows.slice(start, start + limit),
    meta: { page: safePage, limit, total, totalPages }
  };
}

function createId(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24);
  return `prd_${slug || 'item'}_${Math.random().toString(36).slice(2, 7)}`;
}

export async function handleMockRequest(req: MockRequest): Promise<MockResponse> {
  await delay(LATENCY);
  const { method, path, query, body, token } = req;

  // --- auth ---------------------------------------------------------------
  if (method === 'POST' && path === '/auth/login') {
    const creds = (body ?? {}) as {email?: string;password?: string;};
    const email = (creds.email ?? '').trim().toLowerCase();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return fail(400, 'A valid email address is required.');
    }
    if (!creds.password) return fail(400, 'Password is required.');
    if (email !== seedAdmin.email || creds.password !== seedAdmin.password) {
      return fail(401, 'Invalid email or password.');
    }
    return ok({
      accessToken: `${TOKEN_PREFIX}${btoa(`${seedAdmin.id}:${Date.now()}`)}`,
      user: {
        id: seedAdmin.id,
        name: seedAdmin.name,
        email: seedAdmin.email,
        role: seedAdmin.role,
        avatarUrl: seedAdmin.avatarUrl
      }
    });
  }

  if (method === 'GET' && path === '/auth/me') {
    const unauthorized = requireAuth(token);
    if (unauthorized) return unauthorized;
    return ok({
      id: seedAdmin.id,
      name: seedAdmin.name,
      email: seedAdmin.email,
      role: seedAdmin.role,
      avatarUrl: seedAdmin.avatarUrl
    });
  }

  // --- categories ---------------------------------------------------------
  if (method === 'GET' && path === '/categories') {
    return ok([...seedCategories].sort((a, b) => a.name.localeCompare(b.name)));
  }

  // --- products -----------------------------------------------------------
  if (path === '/products') {
    // Reads are public; writes stay behind the JWT guard.
    if (method === 'GET') {
      return ok(listProducts(query));
    }
    if (method === 'POST') {
      const unauthorized = requireAuth(token);
      if (unauthorized) return unauthorized;
      const input = (body ?? {}) as ProductInput;
      const error = validateProduct(input, false);
      if (error) return fail(400, error);
      if (products.some((p) => p.name.trim().toLowerCase() === input.name.trim().toLowerCase())) {
        return fail(409, 'A product with this name already exists.');
      }
      const category = seedCategories.find((c) => c.id === input.categoryId)!;
      const timestamp = new Date().toISOString();
      const created: Product = {
        id: createId(input.name),
        name: input.name.trim(),
        description: input.description?.trim() || null,
        price: input.price,
        discountedPrice: input.discountedPrice ?? null,
        taxIncluded: Boolean(input.taxIncluded),
        discountStart: input.discountStart || null,
        discountEnd: input.discountEnd || null,
        stockQuantity: input.unlimitedStock ? 0 : input.stockQuantity ?? 0,
        unlimitedStock: Boolean(input.unlimitedStock),
        stockStatus: deriveStockStatus(input),
        status: input.status ?? 'DRAFT',
        imageUrls: input.imageUrls ?? [],
        tags: input.tags ?? [],
        colors: input.colors ?? [],
        isFeatured: Boolean(input.isFeatured),
        salesCount: 0,
        categoryId: category.id,
        category: { id: category.id, name: category.name },
        createdAt: timestamp,
        updatedAt: timestamp
      };
      products = [created, ...products];
      persist();
      return ok(created, 201);
    }
  }

  const productMatch = /^\/products\/([^/]+)$/.exec(path);
  if (productMatch) {
    const id = productMatch[1];
    if (method !== 'GET') {
      const unauthorized = requireAuth(token);
      if (unauthorized) return unauthorized;
    }
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return fail(404, `Product with id "${id}" was not found.`);

    if (method === 'GET') return ok(products[index]);

    if (method === 'PATCH') {
      const input = (body ?? {}) as Partial<ProductInput>;
      const merged = { ...products[index], ...input } as Product & Partial<ProductInput>;
      const error = validateProduct(merged, true);
      if (error) return fail(400, error);
      const category =
      seedCategories.find((c) => c.id === (input.categoryId ?? products[index].categoryId)) ?? null;
      if (!category) return fail(400, 'A valid product category is required.');
      const updated: Product = {
        ...products[index],
        ...input,
        description: input.description !== undefined ? input.description || null : products[index].description,
        stockStatus: deriveStockStatus({ ...products[index], ...input }),
        stockQuantity: input.unlimitedStock ?? products[index].unlimitedStock ?
        0 :
        input.stockQuantity ?? products[index].stockQuantity,
        categoryId: category.id,
        category: { id: category.id, name: category.name },
        updatedAt: new Date().toISOString()
      };
      products = products.map((p, i) => i === index ? updated : p);
      persist();
      return ok(updated);
    }

    if (method === 'DELETE') {
      const removed = products[index];
      products = products.filter((_, i) => i !== index);
      persist();
      return ok({ success: true, id: removed.id });
    }
  }

  return fail(404, `Cannot ${method} ${path}`);
}

/** Test/demo helper — restores the seeded catalogue. */
export function resetMockData(): void {
  products = seedProducts.map((p) => ({ ...p }));
  persist();
}
