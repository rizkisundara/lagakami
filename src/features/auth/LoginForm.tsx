'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { AuthError, AuthField, AuthForm, AuthSubmit } from './AuthControls'

const loginSchema = z.object({
  email: z.string().email('Masukkan alamat email yang valid.'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit({ email, password }: LoginFormValues) {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setError(undefined)

    let redirecting = false
    try {
      const { error: authError } = await createClient().auth.signInWithPassword({ email, password })
      if (authError) {
        setError(authError.status === undefined || authError.status >= 500
          ? 'Layanan masuk sedang tidak tersedia. Coba lagi sebentar.'
          : 'Email atau kata sandi salah. Silakan coba lagi.')
        return
      }
      router.push('/admin/dashboard')
      router.refresh()
      redirecting = true
    } catch {
      setError('Layanan masuk sedang tidak tersedia. Coba lagi sebentar.')
    } finally {
      if (!redirecting) {
        submitting.current = false
        setPending(false)
      }
    }
  }

  return (
    <AuthForm onSubmit={(event) => void handleSubmit(onSubmit, () => setError(undefined))(event)} pending={pending}>
      {error && <AuthError message={error} />}
      <AuthField id="email" label="Email" type="email" autoComplete="username" placeholder="nama@email.com"
        disabled={pending} error={errors.email?.message} {...register('email')} />
      <AuthField id="password" label="Kata sandi" type="password" autoComplete="current-password"
        placeholder="Masukkan kata sandi" disabled={pending} error={errors.password?.message} {...register('password')} />
      <p className="lk-auth-alternate"><Link href="/lupa-kata-sandi">Lupa kata sandi?</Link></p>
      <AuthSubmit label="Masuk" pendingLabel="Sedang masuk…" pending={pending} />
      <p className="lk-auth-alternate">Belum punya akun? <Link href="/register">Buat akun</Link></p>
    </AuthForm>
  )
}
