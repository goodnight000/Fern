/**
 * Supabase client singleton for Fern
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

let supabaseClient: SupabaseClient<Database> | null = null;

/**
 * Get the Supabase client instance (singleton pattern)
 * Supports both Next.js (NEXT_PUBLIC_*) and Expo (EXPO_PUBLIC_*) environment variables
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabaseClient) {
    const url =
      process.env['NEXT_PUBLIC_SUPABASE_URL'] ?? process.env['EXPO_PUBLIC_SUPABASE_URL'];
    const key =
      process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'] ?? process.env['EXPO_PUBLIC_SUPABASE_ANON_KEY'];

    if (!url || !key) {
      throw new Error(
        'Missing Supabase environment variables. ' +
          'Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY ' +
          '(or EXPO_PUBLIC_* equivalents for React Native).'
      );
    }

    supabaseClient = createClient<Database>(url, key);
  }
  return supabaseClient;
}

/**
 * Create a new Supabase client with custom options
 * Useful for server-side rendering or service-role operations
 */
export function createSupabaseClient(
  url: string,
  key: string,
  options?: Parameters<typeof createClient>[2]
): SupabaseClient<Database> {
  return createClient<Database>(url, key, options);
}

/**
 * Reset the singleton client (useful for testing)
 */
export function resetSupabaseClient(): void {
  supabaseClient = null;
}
