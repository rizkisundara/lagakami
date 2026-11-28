// src/lib/supabase/server.ts
// Server-side Supabase client (untuk Server Components, Server Actions, Route Handlers)
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient(options?: {
  recovery?: { secure: boolean; deferCookieWrite?: (write: () => void) => void }
}) {
  const cookieStore = await cookies()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    'placeholder-anon-key'

  return createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookieOptions: options?.recovery ? {
        name: 'lk-password-recovery',
        httpOnly: true,
        sameSite: 'lax',
        secure: options.recovery.secure,
      } : undefined,
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          const write = () => {
            try {
              cookiesToSet.forEach(({ name, value, options: cookie }) =>
                cookieStore.set(name, value, options?.recovery && value
                  ? { ...cookie, maxAge: 30 * 60 }
                  : cookie)
              )
            } catch {
              // Server Component tidak bisa set cookies — diabaikan
            }
          }
          if (options?.recovery?.deferCookieWrite) options.recovery.deferCookieWrite(write)
          else write()
        },
      },
    }
  )
}
