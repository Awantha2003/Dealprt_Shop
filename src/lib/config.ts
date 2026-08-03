/**
 * Runtime configuration.
 *
 * In the Next.js app this reads `process.env.NEXT_PUBLIC_API_URL`.
 * Inside this preview environment there is no Node process, so the value falls
 * back to the documented local NestJS port and requests are served by the
 * in-memory server in `services/mockServer.ts`.
 *
 * Set USE_MOCK_API to false to talk to the real NestJS API instead.
 */
declare const process: {env?: Record<string, string | undefined>;} | undefined;

const envApiUrl =
typeof process !== 'undefined' && process?.env ? process.env.NEXT_PUBLIC_API_URL : undefined;

export const API_BASE_URL = envApiUrl ?? 'http://localhost:4000';

export const USE_MOCK_API = true;

export const TOKEN_STORAGE_KEY = 'dealport.accessToken';
export const USER_STORAGE_KEY = 'dealport.user';
export const PRODUCTS_STORAGE_KEY = 'dealport.products';