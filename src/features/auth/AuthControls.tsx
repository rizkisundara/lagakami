'use client'

import { useState, useSyncExternalStore, type InputHTMLAttributes, type FormEventHandler, type ReactNode } from 'react'
import { AlertCircle, ArrowRight, Eye, EyeOff, LoaderCircle } from 'lucide-react'

const subscribeToHydration = () => () => {}
const clientReady = () => true
const serverReady = () => false

export function AuthForm({ children, pending, onSubmit }: {
  children: ReactNode
  pending: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
}) {
  const ready = useSyncExternalStore(subscribeToHydration, clientReady, serverReady)

  return (
    <form method="post" onSubmit={onSubmit} noValidate aria-busy={pending}>
      <fieldset disabled={!ready} className="min-w-0">{children}</fieldset>
      <noscript>
        <p className="lk-auth-hint">Aktifkan JavaScript untuk menggunakan formulir ini.</p>
      </noscript>
    </form>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  error?: string
  hint?: string
}

export function AuthField({ id, label, error, hint, type = 'text', ...input }: FieldProps) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const description = [hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ')
  const VisibilityIcon = visible ? EyeOff : Eye

  return (
    <div className="lk-auth-field">
      <label htmlFor={id}>{label}</label>
      <div className={isPassword ? 'lk-auth-password' : undefined}>
        <input
          {...input}
          id={id}
          type={visible ? 'text' : type}
          required
          aria-invalid={!!error}
          aria-describedby={description || undefined}
        />
        {isPassword && (
          <button
            type="button"
            className="lk-auth-visibility"
            disabled={input.disabled}
            onClick={() => setVisible(!visible)}
            aria-label={(visible ? 'Sembunyikan ' : 'Tampilkan ') + label.toLowerCase()}
            aria-controls={id}
          >
            <VisibilityIcon size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {hint && <p id={id + '-hint'} className="lk-auth-hint">{hint}</p>}
      {error && <p id={id + '-error'} className="lk-auth-field-error" role="alert">{error}</p>}
    </div>
  )
}

export function AuthSubmit({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button type="submit" className="lk-auth-cta" disabled={pending} aria-live="polite">
      {pending ? pendingLabel : label}
      {pending
        ? <LoaderCircle className="lk-auth-spinner" size={18} aria-hidden="true" />
        : <ArrowRight size={18} aria-hidden="true" />}
    </button>
  )
}

export function AuthError({ message }: { message: string }) {
  return (
    <div className="lk-auth-notice lk-auth-notice-error" role="alert">
      <AlertCircle size={18} aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}
