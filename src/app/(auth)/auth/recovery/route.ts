import { type NextRequest, NextResponse } from 'next/server'
import { createRecoveryClient, getRecoveryCallbackUrl } from '@/features/auth/password-recovery'

export async function GET(request: NextRequest) {
  const callbackUrl = getRecoveryCallbackUrl()
  if (!callbackUrl) return new NextResponse(null, { status: 503 })

  const target = new URL('/lupa-kata-sandi?tautan=tidak-valid', callbackUrl)
  const code = request.nextUrl.searchParams.get('code')
  if (code && code.length <= 2048) {
    try {
      const supabase = await createRecoveryClient()
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error && data.session) {
        target.pathname = '/reset-kata-sandi'
        target.search = ''
      }
    } catch {
      // Show the same retry screen for an expired link or unavailable provider.
    }
  }

  const response = NextResponse.redirect(target)
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}
