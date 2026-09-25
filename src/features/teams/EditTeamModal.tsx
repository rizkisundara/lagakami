// src/features/teams/EditTeamModal.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Edit2, X, Phone, User, ImageIcon, Sparkles, AlertCircle } from 'lucide-react'

import { teamSchema, type TeamFormValues } from '@/validators/team.schema'
import { updateTeamAction } from './actions'
import { Modal } from '@/components/ui/Modal'

interface EditTeamModalProps {
  team: {
    id: string
    name: string
    groupName?: string | null
    clubId?: string | null
    region?: string | null
    captainName?: string | null
    picName?: string | null
    picWhatsapp?: string | null
    logoUrl?: string | null
  }
}

export function EditTeamModal({ team }: EditTeamModalProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TeamFormValues>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: team.name || '',
      groupName: team.groupName || '',
      clubId: team.clubId || '',
      region: team.region || '',
      captainName: team.captainName || '',
      picName: team.picName || '',
      picWhatsapp: team.picWhatsapp || '',
      logoUrl: team.logoUrl || '',
    },
  })

  async function onSubmit(values: TeamFormValues) {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await updateTeamAction(team.id, values)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal memperbarui tim.')
        return
      }
      setIsOpen(false)
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui tim.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(true)
          setErrorMessage(null)
        }}
        title="Edit profil tim"
        className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-white px-2.5 py-1.5 font-heading text-xs font-bold uppercase text-black hover:bg-[#FFF3B0] transition-all shadow-[2px_2px_0px_0px_#000] hover:shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer"
      >
        <Edit2 size={13} /> Edit
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div
          className="relative w-full max-w-lg rounded-base border-3 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] my-8 max-h-[90vh] overflow-y-auto cursor-auto select-auto"
          onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between border-b-2 border-black pb-3">
              <div>
                <h3 className="font-heading text-xl font-black text-black tracking-tight">
                  EDIT PROFIL TIM
                </h3>
                <p className="font-body text-xs text-gray-600 mt-0.5">
                  Perbarui data tim, PIC, dan nomor WhatsApp
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-base border-2 border-black bg-white p-1 hover:bg-[#FFD6E0] transition-colors shadow-[2px_2px_0px_0px_#000] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-4 rounded-base border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] whitespace-pre-line">
                <div className="flex items-start gap-2">
                  <AlertCircle size={18} className="shrink-0 text-red-600 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-heading uppercase tracking-wide">Pemberitahuan Kesalahan:</p>
                    <p className="font-normal leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {/* Nama Tim */}
              <div>
                <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                  Nama Tim *
                </label>
                <input
                  type="text"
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

              {/* Grup / Afiliasi Pemisah Bagan */}
              <div>
                <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                  Grup / Afiliasi Pemisah Bagan (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Gresvo (Isi jika ada tim sekandung cth: Gresvo A & B)"
                  className={`w-full rounded-base border-2 ${
                    errors.groupName ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                  } px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                  {...register('groupName')}
                />
                <p className="mt-1 text-[11px] text-gray-500 font-medium leading-relaxed">
                  💡 <strong>Pemisah Bagan Otomatis:</strong> Tim dengan grup yang sama atau awalan nama sama (misal <em>Gresvo A</em> dan <em>Gresvo B</em>) akan otomatis dipisahkan ke pool bagan berbeda agar tidak bertemu sebelum Final!
                </p>
                {errors.groupName && (
                  <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                    <AlertCircle size={13} /> {errors.groupName.message}
                  </p>
                )}
              </div>

              {/* Highlight Card: PIC & WhatsApp */}
              <div className="rounded-base border-2 border-black bg-[#D4F5C4]/40 p-3.5 shadow-[2px_2px_0px_0px_#000] space-y-3">
                <div className="flex items-center gap-1.5 text-black">
                  <Sparkles size={16} className="text-black" />
                  <span className="font-heading text-xs font-black uppercase tracking-wider">
                    Kontak PIC / Penanggung Jawab Tim
                  </span>
                </div>

                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Nama Penanggung Jawab / Official
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      className={`w-full rounded-base border-2 ${
                        errors.picName ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                      } pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                      {...register('picName')}
                    />
                    <User size={15} className="absolute left-3 top-3 text-gray-500" />
                  </div>
                  {errors.picName && (
                    <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                      <AlertCircle size={13} /> {errors.picName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Nomor WhatsApp PIC
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      className={`w-full rounded-base border-2 ${
                        errors.picWhatsapp ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                      } pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                      {...register('picWhatsapp')}
                    />
                    <Phone size={15} className="absolute left-3 top-3 text-gray-500" />
                  </div>
                  <p className="mt-1 text-[11px] text-gray-500 font-medium">
                    Format otomatis dinormalisasi ke format 628xxx untuk chat WA.
                  </p>
                  {errors.picWhatsapp && (
                    <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                      <AlertCircle size={13} /> {errors.picWhatsapp.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Logo Tim (Opsional) */}
              <div>
                <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                  URL Foto / Logo Tim (Opsional)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    className={`w-full rounded-base border-2 ${
                      errors.logoUrl ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                    } pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                    {...register('logoUrl')}
                  />
                  <ImageIcon size={15} className="absolute left-3 top-3 text-gray-500" />
                </div>
                {errors.logoUrl && (
                  <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                    <AlertCircle size={13} /> {errors.logoUrl.message}
                  </p>
                )}
              </div>

              {/* Detail Tambahan (Wilayah & Kapten) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Asal Wilayah *
                  </label>
                  <input
                    type="text"
                    className={`w-full rounded-base border-2 ${
                      errors.region ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                    } px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all`}
                    {...register('region')}
                  />
                  {errors.region && (
                    <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                      <AlertCircle size={13} /> {errors.region.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Nama Kapten Tim (Opsional)
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] transition-all"
                    {...register('captainName')}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-base border-2 border-black bg-white px-4 py-2 font-heading text-xs font-bold uppercase text-black hover:bg-gray-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-base border-2 border-black bg-black px-5 py-2 font-heading text-xs font-black uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-900 disabled:opacity-50 cursor-pointer active:translate-x-[1px] active:translate-y-[1px]"
                >
                  {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN →'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      </>
  )
}

