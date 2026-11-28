import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthFrame } from '@/features/auth/AuthFrame'
import { PasswordRecoveryForm } from '@/features/auth/PasswordRecoveryForm'
import { createRecoveryClient } from '@/features/auth/password-recovery'

export const metadata: Metadata = { title: 'Atur ulang kata sandi' }

export default async function ResetPasswordPage() {
  const supabase = await createRecoveryClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) redirect('/lupa-kata-sandi?tautan=tidak-valid')

  return (
    <AuthFrame mode="reset">
      <PasswordRecoveryForm reset />
    </AuthFrame>
  )
}
