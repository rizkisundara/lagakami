import type { Metadata } from 'next'
import { AuthFrame } from '@/features/auth/AuthFrame'
import { PasswordRecoveryForm } from '@/features/auth/PasswordRecoveryForm'

export const metadata: Metadata = { title: 'Lupa kata sandi' }

export default async function ForgotPasswordPage({ searchParams }: {
  searchParams: Promise<{ tautan?: string }>
}) {
  const { tautan } = await searchParams
  return (
    <AuthFrame mode="recovery">
      <PasswordRecoveryForm invalidLink={tautan === 'tidak-valid'} />
    </AuthFrame>
  )
}
