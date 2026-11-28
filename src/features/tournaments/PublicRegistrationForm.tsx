'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ArrowRight, CheckCircle2, MessageSquare, RotateCcw, Send } from 'lucide-react'
import { publicTournamentRegistrationSchema, type PublicTournamentRegistrationValues } from '@/validators/public-registration.schema'
import { registerTeamPublicAction } from './public-actions'
import { buildWhatsAppUrl, formatRupiah } from '@/lib/utils'

interface PublicRegistrationFormProps {
  tournamentSlug: string
  tournamentName: string
  organizerContact?: string | null
  registrationFee: number
}

function Field({ name, label, hint, error, children }: {
  name: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="mc-reg-field">
      <label htmlFor={name}>{label}</label>
      {children}
      {hint && <p className="mc-muted" id={name + '-hint'}>{hint}</p>}
      {error && <p className="mc-reg-field-error" id={name + '-error'}>{error}</p>}
    </div>
  )
}

export function PublicRegistrationForm({ tournamentSlug, tournamentName, organizerContact, registrationFee }: PublicRegistrationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successData, setSuccessData] = useState<{
    teamName: string
    tournamentName: string
    organizerContact?: string | null
    registrationFee: number
  } | null>(null)
  const confirmation = useRef<HTMLHeadingElement>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PublicTournamentRegistrationValues>({
    resolver: zodResolver(publicTournamentRegistrationSchema),
    defaultValues: {
      tournamentSlug, name: '', groupName: '', region: '', captainName: '', picName: '', picWhatsapp: '', logoUrl: '',
    },
  })

  useEffect(() => { if (successData) confirmation.current?.focus() }, [successData])

  function input(name: Exclude<keyof PublicTournamentRegistrationValues, 'tournamentSlug'>, hint = false) {
    const id = 'reg-' + name
    const error = errors[name]
    return {
      ...register(name),
      id,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': [hint ? id + '-hint' : '', error ? id + '-error' : ''].filter(Boolean).join(' ') || undefined,
    }
  }

  async function onSubmit(values: PublicTournamentRegistrationValues) {
    setIsSubmitting(true)
    setErrorMessage(null)
    try {
      const result = await registerTeamPublicAction(values)
      if (!result.success) {
        setErrorMessage(result.error || 'Terjadi kesalahan saat mengirim pendaftaran.')
        return
      }
      setSuccessData({
        teamName: result.teamName,
        tournamentName: result.tournamentName || tournamentName,
        organizerContact: result.organizerContact ?? organizerContact,
        registrationFee: result.registrationFee ?? registrationFee,
      })
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal mengirim pendaftaran.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (successData) {
    const whatsapp = successData.organizerContact ? buildWhatsAppUrl(
      successData.organizerContact,
      'Halo panitia ' + successData.tournamentName + ', kami telah mendaftarkan tim ' + successData.teamName + '. Mohon informasi konfirmasi dan teknis selanjutnya.',
    ) : null
    return (
      <section className="mc-card mc-reg-confirmation" aria-labelledby="mc-reg-confirmed">
        <div className="mc-reg-success-icon"><CheckCircle2 size={30} aria-hidden /></div>
        <h2 id="mc-reg-confirmed" ref={confirmation} tabIndex={-1}>Tim berhasil didaftarkan</h2>
        <p>Tim <strong>{successData.teamName}</strong> sudah tercatat untuk {successData.tournamentName}.</p>
        <dl className="mc-facts">
          <div><dt>Biaya pendaftaran</dt><dd>{successData.registrationFee > 0 ? formatRupiah(successData.registrationFee) + ' / tim' : 'Gratis'}</dd></div>
        </dl>
        {successData.registrationFee > 0 ? (
          <div className="mc-reg-payment-state" role="status">
            <strong>Menunggu pembayaran · belum lunas</strong>
            <p>Biaya tercatat sebesar {formatRupiah(successData.registrationFee)} per tim. Pendaftaran ini belum berarti pembayaran sudah terverifikasi.</p>
            <p>Gunakan petunjuk pembayaran resmi dari panitia. Jangan mengirim pembayaran ke rekening yang belum dikonfirmasi.</p>
          </div>
        ) : <p className="mc-muted">Pendaftaran tercatat tanpa biaya.</p>}
        <div className="mc-reg-actions">
          {whatsapp ? <a className="rally-button rally-primary" href={whatsapp} target="_blank" rel="noopener noreferrer">
            <MessageSquare size={16} aria-hidden /> {successData.registrationFee > 0 ? 'Tanyakan petunjuk pembayaran' : 'Hubungi panitia'}
          </a> : <Link className="rally-button rally-primary" href={'/turnamen/' + encodeURIComponent(tournamentSlug) + '#informasi'}>
            <MessageSquare size={16} aria-hidden /> Lihat informasi panitia
          </Link>}
          <button className="rally-button mc-reg-secondary" type="button" onClick={() => {
            setSuccessData(null)
            reset()
            requestAnimationFrame(() => document.getElementById('reg-name')?.focus())
          }}><RotateCcw size={16} aria-hidden /> Daftarkan tim lain</button>
        </div>
      </section>
    )
  }

  return (
    <section className="mc-card mc-reg-form" aria-labelledby="mc-reg-form-title">
      <header>
        <h2 id="mc-reg-form-title">Data tim peserta</h2>
        <p className="mc-muted">Lengkapi data tim dan kontak penanggung jawab. Kolom bertanda * wajib diisi.</p>
      </header>
      {errorMessage && <div className="mc-reg-alert" role="alert"><AlertCircle size={18} aria-hidden /><p>{errorMessage}</p></div>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting}>
        <input type="hidden" {...register('tournamentSlug')} />
        <Field name="reg-name" label="Nama tim *" error={errors.name?.message}>
          <input type="text" required placeholder="Contoh: Gresvo A" {...input('name')} />
        </Field>
        <Field name="reg-groupName" label="Grup atau afiliasi (opsional)" error={errors.groupName?.message}
          hint="Gunakan nama grup yang sama untuk tim satu klub. Sistem pengundian memakai afiliasi ini untuk membantu memisahkan tim ke pool berbeda.">
          <input type="text" placeholder="Contoh: Gresvo" {...input('groupName', true)} />
        </Field>
        <Field name="reg-region" label="Asal wilayah *" error={errors.region?.message}>
          <input type="text" required placeholder="Contoh: Kecamatan Cibinong" {...input('region')} />
        </Field>
        <fieldset className="mc-reg-contact">
          <legend>Penanggung jawab tim</legend>
          <p className="mc-muted">Panitia memakai nomor WhatsApp ini untuk konfirmasi dan pengumuman turnamen.</p>
          <div className="mc-reg-fields">
            <Field name="reg-picName" label="Nama penanggung jawab *" error={errors.picName?.message}>
              <input type="text" required autoComplete="name" {...input('picName')} />
            </Field>
            <Field name="reg-picWhatsapp" label="Nomor WhatsApp aktif *" error={errors.picWhatsapp?.message}>
              <input type="tel" required autoComplete="tel" placeholder="08…" {...input('picWhatsapp')} />
            </Field>
          </div>
        </fieldset>
        <div className="mc-reg-fields">
          <Field name="reg-captainName" label="Nama kapten (opsional)" error={errors.captainName?.message}>
            <input type="text" {...input('captainName')} />
          </Field>
          <Field name="reg-logoUrl" label="Tautan logo tim (opsional)" error={errors.logoUrl?.message}>
            <input type="url" placeholder="https://" {...input('logoUrl')} />
          </Field>
        </div>
        <p className="mc-muted mc-reg-privacy">Nama tim, wilayah, dan logo yang dikirim dapat ditampilkan pada daftar peserta publik. Nama kapten dan kontak WhatsApp digunakan panitia untuk administrasi serta konfirmasi, dan tidak ditampilkan di halaman publik. <Link href="/privasi">Baca informasi privasi</Link>.</p>
        <p className="mc-muted">Dengan mengirim formulir, tim menyetujui aturan turnamen yang ditetapkan panitia.</p>
        <button className="rally-button rally-primary" type="submit" disabled={isSubmitting}>
          <Send size={16} aria-hidden /> {isSubmitting ? 'Mengirim pendaftaran…' : 'Kirim pendaftaran'} <ArrowRight size={16} aria-hidden />
        </button>
      </form>
    </section>
  )
}
