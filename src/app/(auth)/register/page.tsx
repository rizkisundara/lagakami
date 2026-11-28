import type { Metadata } from 'next'
import { AuthFrame } from '@/features/auth/AuthFrame'
import { RegisterForm } from '@/features/auth/RegisterForm'

export const metadata: Metadata = { title: 'Buat akun panitia' }

export default function RegisterPage() {
  return (
    <AuthFrame mode="register">
      <RegisterForm />
    </AuthFrame>
  )
}
