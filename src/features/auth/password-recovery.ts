import { createClient } from '@/lib/supabase/server'

export function getRecoveryCallbackUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL
  if (!configured) return null

  try {
    const url = new URL(configured)
    if (url.username || url.password) return null
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (url.protocol !== 'https:' && !(loopback && url.protocol === 'http:')) return null
    return new URL('/auth/recovery', url.origin)
  } catch {
    return null
  }
}

export function createRecoveryClient(deferCookieWrite?: (write: () => void) => void) {
  return createClient({
    recovery: { secure: getRecoveryCallbackUrl()?.protocol === 'https:', deferCookieWrite },
  })
}
