import type { Metadata } from 'next'
import { AuthFrame } from '@/features/auth/AuthFrame'
import { LoginForm } from '@/features/auth/LoginForm'

export const metadata: Metadata = { title: 'Masuk ke akun panitia' }

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ reset?: string }>
}) {
  const { reset } = await searchParams
  return (
    <AuthFrame mode="login">
      {reset === 'berhasil' && (
        <div className="lk-auth-notice" role="status">
          <p>Kata sandi berhasil diperbarui. Masuk dengan kata sandi baru.</p>
        </div>
      )}
      <LoginForm />
    </AuthFrame>
  )
}
