// src/lib/supabase/middleware.ts
// Helper untuk update session di middleware
import { createServerClient, type SetAllCookies } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const isAdminRoute = pathname.startsWith('/admin') || pathname.startsWith('/dashboard')
  const isAuthRoute = pathname === '/login' || pathname === '/register'

  if (!isAdminRoute && !isAuthRoute) {
    return NextResponse.next({ request })
  }

  const sessionCookies: Parameters<SetAllCookies>[0] = []
  const sessionHeaders = new Headers()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    'placeholder-anon-key'

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          sessionCookies.push(...cookiesToSet)
          Object.entries(headers).forEach(([key, value]) => sessionHeaders.set(key, value))
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()
  let removedCredentials = false
  if (isAuthRoute) {
    for (const field of ['email', 'password', 'confirmPassword', 'fullName']) {
      if (url.searchParams.has(field)) {
        url.searchParams.delete(field)
        removedCredentials = true
      }
    }
  }
  if (isAdminRoute && !user) {
    url.pathname = '/login'
  } else if (isAuthRoute && user) {
    url.pathname = '/admin/dashboard'
  }

  const response = url.href === request.nextUrl.href ? NextResponse.next({ request }) : NextResponse.redirect(url)
  sessionCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
  sessionHeaders.forEach((value, key) => response.headers.set(key, value))
  if (removedCredentials) {
    response.headers.set('Cache-Control', 'no-store')
    response.headers.set('Referrer-Policy', 'no-referrer')
  }
  return response
}
