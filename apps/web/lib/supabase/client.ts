import { createBrowserClient as createSupabaseBrowserClient } from '@supabase/ssr';

/**
 * Creates a Supabase client for browser/client-side usage
 * This client handles auth state automatically using cookies
 */
export function createBrowserClient() {
  const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL'];
  const supabaseAnonKey = process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
    );
  }

  // Detect placeholder values
  if (supabaseUrl.includes('your-project-id') || supabaseAnonKey === 'your-anon-key-here') {
    throw new Error(
      'Supabase credentials are still set to placeholder values. Please update .env.local with your actual Supabase credentials from https://app.supabase.com (Settings > API)'
    );
  }

  return createSupabaseBrowserClient(supabaseUrl, supabaseAnonKey);
}
