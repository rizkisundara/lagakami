'use client'

import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import { AuthError, AuthField, AuthForm, AuthSubmit } from './AuthControls'
import { requestPasswordRecovery, updateRecoveryPassword } from './password-recovery-actions'

export function PasswordRecoveryForm({ reset = false, invalidLink = false }: {
  reset?: boolean
  invalidLink?: boolean
}) {
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(invalidLink
    ? 'Tautan tidak bisa digunakan atau sesi pemulihan sudah berakhir. Minta tautan baru dari halaman ini.'
    : undefined)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !event.currentTarget.reportValidity()) return
    const fields = new FormData(event.currentTarget)
    submitting.current = true
    setPending(true)
    setError(undefined)
    try {
      const result = reset
        ? await updateRecoveryPassword(String(fields.get('password') ?? ''), String(fields.get('confirmation') ?? ''))
        : await requestPasswordRecovery(String(fields.get('email') ?? ''))
      if (result.error) setError(result.error)
      else setSuccess(true)
    } catch {
      setError('Layanan reset kata sandi sedang tidak tersedia. Coba lagi sebentar.')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <>
      {success ? (
        <div className="lk-auth-notice" role="status">
          <p>Jika email terdaftar, tautan reset akan dikirim. Periksa kotak masuk dan folder spam. Buka tautan di browser yang sama.</p>
        </div>
      ) : (
        <AuthForm pending={pending} onSubmit={submit}>
          {error && <AuthError message={error} />}
          {reset ? (
            <>
              <AuthField id="recovery-password" name="password" label="Kata sandi baru" type="password"
                autoComplete="new-password" minLength={6} maxLength={72} hint="Gunakan minimal 6 karakter." disabled={pending} />
              <AuthField id="recovery-confirmation" name="confirmation" label="Ulangi kata sandi baru" type="password"
                autoComplete="new-password" minLength={6} maxLength={72} disabled={pending} />
            </>
          ) : (
            <AuthField id="recovery-email" name="email" label="Email akun" type="email"
              autoComplete="email" maxLength={254} placeholder="nama@email.com" disabled={pending} />
          )}
          <AuthSubmit label={reset ? 'Simpan kata sandi' : 'Kirim tautan reset'}
            pendingLabel={reset ? 'Menyimpan…' : 'Mengirim…'} pending={pending} />
        </AuthForm>
      )}
      {reset && !success && <p className="lk-auth-alternate"><Link href="/lupa-kata-sandi">Minta tautan baru</Link></p>}
      <p className="lk-auth-alternate"><Link href="/login">Kembali ke halaman masuk</Link></p>
    </>
  )
}
