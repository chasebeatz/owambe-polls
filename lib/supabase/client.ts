import { createBrowserClient } from '@supabase/ssr'

// Supabase client for Client Components (e.g. live results via Realtime).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
