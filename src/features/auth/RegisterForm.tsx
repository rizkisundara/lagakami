'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AuthError, AuthField, AuthForm, AuthSubmit } from './AuthControls'

const passwordHint = 'Minimal 6 karakter.'
const registrationError = 'Pendaftaran gagal. Silakan coba lagi.'
const registerSchema = z.object({
  fullName: z.string().min(2, 'Nama lengkap minimal 2 karakter.'),
  email: z.string().email('Masukkan alamat email yang valid.'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.'),
  confirmPassword: z.string().min(6, 'Konfirmasi kata sandi minimal 6 karakter.'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Konfirmasi kata sandi tidak cocok.',
  path: ['confirmPassword'],
})

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const router = useRouter()
  const submitting = useRef(false)
  const successNotice = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [success, setSuccess] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  })

  useEffect(() => {
    if (success) successNotice.current?.focus()
  }, [success])

  async function onSubmit({ email, password, fullName }: RegisterFormValues) {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setError(undefined)

    let redirecting = false
    try {
      const { data, error: authError } = await createClient().auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      })

      if (authError) {
        setError(registrationError)
      } else if (data.session) {
        router.push('/admin/dashboard')
        router.refresh()
        redirecting = true
      } else if (data.user) {
        reset()
        setSuccess(true)
      } else {
        setError(registrationError)
      }
    } catch {
      setError(registrationError)
    } finally {
      if (!redirecting) {
        submitting.current = false
        setPending(false)
      }
    }
  }

  if (success) {
    return (
      <div className="lk-auth-success">
        <div ref={successNotice} tabIndex={-1} className="lk-auth-notice lk-auth-notice-success" role="status">
          <CheckCircle2 size={20} aria-hidden="true" />
          <div>
            <h2>Pendaftaran berhasil</h2>
            <p>Cek email untuk mengaktifkan akun. Jika perlu bantuan, hubungi Super Admin.</p>
          </div>
        </div>
        <Link href="/login" className="lk-auth-cta">
          Kembali ke halaman masuk <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <AuthForm onSubmit={(event) => void handleSubmit(onSubmit, () => setError(undefined))(event)} pending={pending}>
      {error && <AuthError message={error} />}
      <AuthField id="fullName" label="Nama lengkap" autoComplete="name" placeholder="Nama penanggung jawab"
        disabled={pending} error={errors.fullName?.message} {...register('fullName')} />
      <AuthField id="email" label="Email" type="email" autoComplete="email" placeholder="nama@email.com"
        disabled={pending} error={errors.email?.message} {...register('email')} />
      <AuthField id="password" label="Kata sandi" type="password" autoComplete="new-password" placeholder="Buat kata sandi"
        disabled={pending} error={errors.password?.message} hint={passwordHint} {...register('password')} />
      <AuthField id="confirmPassword" label="Konfirmasi kata sandi" type="password" autoComplete="new-password"
        placeholder="Ulangi kata sandi" disabled={pending} error={errors.confirmPassword?.message} {...register('confirmPassword')} />
      <AuthSubmit label="Buat akun" pendingLabel="Sedang membuat akun…" pending={pending} />
      <p className="lk-auth-alternate">Sudah punya akun? <Link href="/login">Masuk</Link></p>
    </AuthForm>
  )
}
