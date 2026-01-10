import { createServerClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { secureLogger } from '@/lib/api/secure-logger';

/**
 * Logout endpoint - signs out the user and clears session
 */
export async function POST() {
  try {
    const supabase = await createServerClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      secureLogger.error('Logout error', error);
      return NextResponse.json(
        { error: 'Failed to sign out' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    secureLogger.error('Unexpected logout error', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
