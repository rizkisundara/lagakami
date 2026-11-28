import type { Metadata } from 'next'
import { AuthFrame } from '@/features/auth/AuthFrame'
import { LoginForm } from '@/features/auth/LoginForm'

export const metadata: Metadata = { title: 'Masuk ke akun panitia' }

export default function LoginPage() {
  return (
    <AuthFrame mode="login">
      <LoginForm />
    </AuthFrame>
  )
}
