// src/features/tournaments/PublicRegistrationForm.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Sparkles,
  Phone,
  User,
  AlertCircle,
  CheckCircle2,
  MapPin,
  ImageIcon,
  MessageSquare,
  RefreshCw,
  Send,
} from 'lucide-react'

import {
  publicTournamentRegistrationSchema,
  type PublicTournamentRegistrationValues,
} from '@/validators/public-registration.schema'
import { registerTeamPublicAction } from './public-actions'
import { buildWhatsAppUrl } from '@/lib/utils'

interface PublicRegistrationFormProps {
  tournamentSlug: string
  tournamentName: string
  organizerContact?: string | null
  registrationFee: number
}

export function PublicRegistrationForm({
  tournamentSlug,
  tournamentName,
  organizerContact,
  registrationFee,
}: PublicRegistrationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successData, setSuccessData] = useState<{
    teamName: string
    tournamentName: string
    organizerContact?: string | null
    registrationFee: number
  } | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PublicTournamentRegistrationValues>({
    resolver: zodResolver(publicTournamentRegistrationSchema),
    defaultValues: {
      tournamentSlug,
      name: '',
      groupName: '',
      region: '',
      captainName: '',
      picName: '',
      picWhatsapp: '',
      logoUrl: '',
    },
  })

  async function onSubmit(values: PublicTournamentRegistrationValues) {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await registerTeamPublicAction(values)
      if (!res.success) {
        setErrorMessage(res.error || 'Terjadi kesalahan saat mengirim pendaftaran.')
        return
      }

      setSuccessData({
        teamName: res.teamName,
        tournamentName: res.tournamentName,
        organizerContact: res.organizerContact ?? organizerContact,
        registrationFee: res.registrationFee ?? registrationFee,
      })
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengirim pendaftaran.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Tampilan Berhasil / Konfirmasi
  if (successData) {
    const waPanitiaUrl = successData.organizerContact
      ? buildWhatsAppUrl(
          successData.organizerContact,
          `Halo Panitia ${successData.tournamentName}, kami telah mendaftarkan tim *${successData.teamName}* melalui formulir pendaftaran online. Mohon informasi konfirmasi dan teknis selanjutnya.`
        )
      : null

    return (
      <div className="rounded-base border-3 border-black bg-white p-6 sm:p-8 shadow-[4px_4px_0px_0px_#000] space-y-6 text-center">
        <div className="mx-auto size-16 rounded-base border-2 border-black bg-[#D4F5C4] flex items-center justify-center shadow-[3px_3px_0px_0px_#000]">
          <CheckCircle2 size={36} className="text-black" />
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-base border-2 border-black bg-[#FEF08A] px-3 py-1 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[1px_1px_0px_0px_#000]">
            Pendaftaran Diterima
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-black text-black tracking-tight">
            SELAMAT! TIM ANDA BERHASIL DIDAFTARKAN
          </h2>
          <p className="font-body text-sm text-gray-700 max-w-lg mx-auto font-medium">
            Profil tim <strong className="text-black">&quot;{successData.teamName}&quot;</strong> telah resmi tercatat di sistem turnamen <strong className="text-black">&quot;{successData.tournamentName}&quot;</strong>.
          </p>
        </div>

        <div className="rounded-base border-2 border-black bg-gray-50 p-4 max-w-md mx-auto text-left space-y-2 font-body text-xs sm:text-sm shadow-[2px_2px_0px_0px_#000]">
          <div className="flex justify-between border-b border-gray-200 pb-1.5">
            <span className="text-gray-500 font-bold uppercase">Nama Tim:</span>
            <span className="font-bold text-black">{successData.teamName}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 pb-1.5">
            <span className="text-gray-500 font-bold uppercase">Status Tim:</span>
            <span className="font-bold text-black">Tercatat di Daftar Peserta</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 font-bold uppercase">Biaya Registrasi:</span>
            <span className="font-bold text-black">
              {successData.registrationFee > 0
                ? `Rp ${successData.registrationFee.toLocaleString('id-ID')}`
                : 'Gratis'}
            </span>
          </div>
        </div>

        <div className="space-y-3 pt-2 max-w-md mx-auto">
          {waPanitiaUrl && (
            <a
              href={waPanitiaUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-base border-2 border-black bg-[#25D366] px-5 py-3 font-heading text-xs font-black uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#000] hover:bg-[#20bd5a] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000]"
            >
              <MessageSquare size={18} /> Konfirmasi ke Panitia via WhatsApp →
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              setSuccessData(null)
              reset()
            }}
            className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-base border-2 border-black bg-white px-5 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000]"
          >
            <RefreshCw size={14} /> Daftarkan Tim Lainnya (Tim B / Tim Tambahan)
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-base border-3 border-black bg-white p-5 sm:p-8 shadow-[4px_4px_0px_0px_#000] space-y-6">
      {/* Form Title */}
      <div className="border-b-2 border-black pb-4">
        <div className="flex items-center gap-2">
          <span className="rounded-base border-2 border-black bg-[#BAE6FD] px-2 py-0.5 font-heading text-[11px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
            FORMULIR RESMI
          </span>
          <span className="font-body text-xs text-gray-500">• {tournamentName}</span>
        </div>
        <h2 className="mt-1.5 font-heading text-2xl sm:text-3xl font-black text-black tracking-tight">
          REGISTRASI TIM PESERTA
        </h2>
        <p className="font-body text-xs sm:text-sm text-gray-600 mt-1 font-medium">
          Lengkapi data tim dan kontak penanggung jawab untuk konfirmasi keikutsertaan turnamen.
        </p>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="rounded-base border-2 border-black bg-[#FFD6E0] p-4 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] whitespace-pre-line">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="shrink-0 text-red-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-heading uppercase tracking-wide">Pemberitahuan Kesalahan:</p>
              <p className="font-normal leading-relaxed">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <input type="hidden" value={tournamentSlug} {...register('tournamentSlug')} />

        {/* 1. Nama Tim */}
        <div>
          <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
            Nama Tim *
          </label>
          <input
            type="text"
            placeholder="Contoh: Gresvo A atau Satria Perkasa"
            className={`w-full rounded-base border-2 ${
              errors.name ? 'border-red-600 bg-red-50' : 'border-black bg-white'
            } px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
            {...register('name')}
          />
          {errors.name && (
            <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
              <AlertCircle size={13} /> {errors.name.message}
            </p>
          )}
        </div>

        {/* 2. Grup / Afiliasi Bagan */}
        <div>
          <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
            Grup / Afiliasi Pemisah Bagan (Opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: Gresvo (Isi jika mendaftarkan tim sekandung cth: Gresvo A & B)"
            className={`w-full rounded-base border-2 ${
              errors.groupName ? 'border-red-600 bg-red-50' : 'border-black bg-white'
            } px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
            {...register('groupName')}
          />
          <p className="mt-1 text-[11px] text-gray-500 font-medium leading-relaxed">
            💡 <strong>Pemisah Bagan Otomatis:</strong> Tim dengan grup sama atau awalan serupa (misal <em>Gresvo A</em> dan <em>Gresvo B</em>) akan otomatis dipisahkan ke Pool Atas & Bawah agar baru bertemu di Final!
          </p>
          {errors.groupName && (
            <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
              <AlertCircle size={13} /> {errors.groupName.message}
            </p>
          )}
        </div>

        {/* 3. Asal Wilayah */}
        <div>
          <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
            Asal Wilayah (Kecamatan / Kabupaten / Desa) *
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Contoh: Kec. Cibinong, Kab. Bogor"
              className={`w-full rounded-base border-2 ${
                errors.region ? 'border-red-600 bg-red-50' : 'border-black bg-white'
              } pl-9 pr-3 py-2.5 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
              {...register('region')}
            />
            <MapPin size={16} className="absolute left-3 top-3 text-gray-500" />
          </div>
          {errors.region && (
            <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
              <AlertCircle size={13} /> {errors.region.message}
            </p>
          )}
        </div>

        {/* 4. Highlight Section: PIC & WhatsApp */}
        <div className="rounded-base border-2 border-black bg-[#D4F5C4]/40 p-4 shadow-[2px_2px_0px_0px_#000] space-y-3.5">
          <div className="flex items-center gap-1.5 text-black">
            <Sparkles size={16} className="text-black" />
            <span className="font-heading text-xs font-black uppercase tracking-wider">
              Kontak Penanggung Jawab / Official Tim
            </span>
          </div>
          <p className="font-body text-[11px] text-gray-700 font-medium">
            Panitia turnamen akan menghubungi nomor WhatsApp ini untuk konfirmasi keikutsertaan dan pengumuman bagan pertandingan.
          </p>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Official / PIC *
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Contoh: Pak Budi Santoso (Manajer)"
                className={`w-full rounded-base border-2 ${
                  errors.picName ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                } pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                {...register('picName')}
              />
              <User size={15} className="absolute left-3 top-2.5 text-gray-500" />
            </div>
            {errors.picName && (
              <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                <AlertCircle size={13} /> {errors.picName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nomor WhatsApp Aktif *
            </label>
            <div className="relative">
              <input
                type="tel"
                placeholder="Contoh: 081234567890"
                className={`w-full rounded-base border-2 ${
                  errors.picWhatsapp ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                } pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                {...register('picWhatsapp')}
              />
              <Phone size={15} className="absolute left-3 top-2.5 text-gray-500" />
            </div>
            {errors.picWhatsapp && (
              <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                <AlertCircle size={13} /> {errors.picWhatsapp.message}
              </p>
            )}
          </div>
        </div>

        {/* 5. Detail Tambahan (Kapten & Logo) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Kapten Tim (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Dimas Anggara"
              className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all"
              {...register('captainName')}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              URL Foto / Logo Tim (Opsional)
            </label>
            <div className="relative">
              <input
                type="url"
                placeholder="https://contoh.com/logo.png"
                className={`w-full rounded-base border-2 ${
                  errors.logoUrl ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                } pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                {...register('logoUrl')}
              />
              <ImageIcon size={15} className="absolute left-3 top-2.5 text-gray-500" />
            </div>
            {errors.logoUrl && (
              <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                <AlertCircle size={13} /> {errors.logoUrl.message}
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex min-h-[50px] items-center justify-center gap-2 rounded-base border-2 border-black bg-black px-6 py-3.5 font-heading text-sm font-black uppercase tracking-wider text-white shadow-[4px_4px_0px_0px_#000] hover:bg-gray-900 transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:opacity-50 cursor-pointer"
          >
            <Send size={16} />
            {isSubmitting ? 'MENGIRIM PENDAFTARAN...' : 'KIRIM PENDAFTARAN RESMI →'}
          </button>
          <p className="mt-2 text-center font-body text-[11px] text-gray-500 font-medium">
            Dengan mengirim pendaftaran, tim Anda setuju mengikuti regulasi turnamen yang ditetapkan panitia.
          </p>
        </div>
      </form>
    </div>
  )
}
