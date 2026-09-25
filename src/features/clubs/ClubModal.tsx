// src/features/clubs/ClubModal.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, X, AlertCircle } from 'lucide-react'

import { clubSchema, type ClubFormValues } from '@/validators/club.schema'
import { createClubAction } from './actions'
import { Modal } from '@/components/ui/Modal'

export function ClubModal() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClubFormValues>({
    resolver: zodResolver(clubSchema),
    defaultValues: {
      name: '',
      shortName: '',
      region: '',
      description: '',
    },
  })

  async function onSubmit(values: ClubFormValues) {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await createClubAction(values)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal membuat klub induk.')
        return
      }
      reset()
      setIsOpen(false)
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal membuat klub induk.')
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
        className="inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-black bg-black px-4 py-2 font-body text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
      >
        <Plus size={16} /> + Tambah Klub Induk
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div
          className="relative w-full max-w-md border-4 border-black bg-white p-6 nb-shadow-xl max-h-[90vh] overflow-y-auto cursor-auto select-auto"
          onClick={(e) => e.stopPropagation()}
        >
            <div className="mb-4 flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="font-heading text-xl font-black text-black">
                TAMBAH KLUB INDUK
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="border-2 border-black bg-white p-1 hover:bg-[#FFD6E0]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-4 border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] whitespace-pre-line">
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
              <div>
                <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                  Nama Klub Induk *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Garuda Volleyball Club"
                  className={`w-full border-2 ${
                    errors.name ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                  } px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none`}
                  {...register('name')}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                    <AlertCircle size={13} /> {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                  Singkatan Nama (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Garuda VC"
                  className={`w-full border-2 ${
                    errors.shortName ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                  } px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none`}
                  {...register('shortName')}
                />
                {errors.shortName && (
                  <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                    <AlertCircle size={13} /> {errors.shortName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                  Asal Wilayah *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Desa Mekarjaya, Kec. Cibinong"
                  className={`w-full border-2 ${
                    errors.region ? 'border-red-600 bg-red-50' : 'border-black bg-white'
                  } px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none`}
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
                  Keterangan (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Profil singkat klub..."
                  className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                  {...register('description')}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="border-2 border-black bg-white px-4 py-2 font-body text-xs font-bold uppercase text-black hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="border-2 border-black bg-black px-5 py-2 font-body text-xs font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-900 disabled:opacity-50"
                >
                  {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN KLUB →'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      </>
  )
}
