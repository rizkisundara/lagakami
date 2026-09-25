// src/features/operators/EditOperatorModal.tsx
'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Edit2, AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { handleUpdateOperator } from './actions'
import { Modal } from '@/components/ui/Modal'

const editOperatorSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  isActive: z.boolean(),
})

type EditOperatorValues = z.infer<typeof editOperatorSchema>

export interface OperatorToEdit {
  id: string
  fullName: string
  email: string
  isActive: boolean
}

interface EditOperatorModalProps {
  operator: OperatorToEdit | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function EditOperatorModal({ operator, isOpen, onClose, onSuccess }: EditOperatorModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditOperatorValues>({
    resolver: zodResolver(editOperatorSchema),
    defaultValues: {
      fullName: '',
      isActive: true,
    },
  })

  const isActive = watch('isActive')

  useEffect(() => {
    if (operator) {
      reset({
        fullName: operator.fullName,
        isActive: operator.isActive,
      })
      setErrorMessage(null)
    }
  }, [operator, reset])

  if (!isOpen || !operator) return null

  async function onSubmit(data: EditOperatorValues) {
    if (!operator) return
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await handleUpdateOperator(operator.id, data)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal memperbarui data wasit.')
        setIsSubmitting(false)
        return
      }

      onSuccess()
      onClose()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div
        className="relative w-full max-w-lg border-3 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="border-2 border-black bg-[#C8E6FF] p-1.5 shadow-[2px_2px_0px_0px_#000]">
              <Edit2 className="h-5 w-5 text-black" />
            </div>
            <div>
              <h2 className="font-heading text-lg sm:text-xl font-black text-black">
                EDIT WASIT / OPERATOR
              </h2>
              <p className="font-body text-xs text-gray-600">
                Ubah informasi profil atau status aktif wasit
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-black bg-white p-1 hover:bg-[#FFD6CC] transition-all"
          >
            <X className="h-5 w-5 text-black" />
          </button>
        </div>

        {/* Notifikasi Error */}
        {errorMessage && (
          <div className="mb-4 flex items-center gap-2 border-2 border-black bg-[#FFD6CC] p-3 text-xs font-bold text-red-800 shadow-[2px_2px_0px_0px_#000]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Form Edit */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email (Read-only) */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Email Akun (Tidak dapat diubah)
            </label>
            <input
              type="email"
              value={operator.email}
              disabled
              className="w-full border-2 border-black bg-gray-100 p-2.5 font-body text-xs sm:text-sm text-gray-600 cursor-not-allowed shadow-[2px_2px_0px_0px_#000]"
            />
          </div>

          {/* Nama Lengkap */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Lengkap Wasit *
            </label>
            <input
              {...register('fullName')}
              type="text"
              className="w-full border-2 border-black p-2.5 font-body text-xs sm:text-sm text-black focus:bg-[#FEF08A] focus:outline-none shadow-[2px_2px_0px_0px_#000]"
            />
            {errors.fullName && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Status Akun */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Status Akun
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setValue('isActive', true)}
                className={`flex-1 flex items-center justify-center gap-2 border-2 border-black p-2.5 font-body text-xs font-bold uppercase transition-all ${
                  isActive
                    ? 'bg-[#D4F5C4] shadow-[3px_3px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 text-green-700" />
                Aktif
              </button>
              <button
                type="button"
                onClick={() => setValue('isActive', false)}
                className={`flex-1 flex items-center justify-center gap-2 border-2 border-black p-2.5 font-body text-xs font-bold uppercase transition-all ${
                  !isActive
                    ? 'bg-[#FFD6CC] shadow-[3px_3px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <XCircle className="h-4 w-4 text-red-700" />
                Non-Aktif
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-black mt-5">
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-black bg-white px-4 py-2 font-heading text-xs font-bold uppercase text-black hover:bg-gray-100 shadow-[2px_2px_0px_0px_#000]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 border-2 border-black bg-[#C8E6FF] px-5 py-2 font-heading text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] disabled:opacity-50 transition-all"
            >
              <Edit2 className="h-4 w-4" />
              {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
