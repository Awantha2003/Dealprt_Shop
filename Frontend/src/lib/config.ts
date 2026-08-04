/**
 * Runtime configuration.
 *
 * Next.js exposes browser-safe variables with the NEXT_PUBLIC_ prefix.
 * Product features always use the NestJS API; the mock server is not used by
 * the application runtime.
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

export const TOKEN_STORAGE_KEY = 'dealport.accessToken';
export const USER_STORAGE_KEY = 'dealport.user';
/** Retained only for the optional development mock utility; production code does not import it. */
export const PRODUCTS_STORAGE_KEY = 'dealport.products';
