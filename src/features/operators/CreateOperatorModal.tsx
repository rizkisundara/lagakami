// src/features/operators/CreateOperatorModal.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, UserPlus, AlertCircle, Eye, EyeOff, Activity, ShieldCheck } from 'lucide-react'
import { handleCreateOperator } from './actions'
import { Modal } from '@/components/ui/Modal'

const createOperatorSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

type CreateOperatorValues = z.infer<typeof createOperatorSchema>

interface CreateOperatorModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function CreateOperatorModal({ isOpen, onClose, onSuccess }: CreateOperatorModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateOperatorValues>({
    resolver: zodResolver(createOperatorSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  })

  if (!isOpen) return null

  async function onSubmit(data: CreateOperatorValues) {
    setIsSubmitting(true)
    setErrorMessage(null)

    const formData = new FormData()
    formData.append('fullName', data.fullName)
    formData.append('email', data.email)
    formData.append('password', data.password)

    try {
      const res = await handleCreateOperator(null, formData)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menambahkan wasit/operator.')
        setIsSubmitting(false)
        return
      }

      reset()
      onSuccess()
      onClose()
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Terjadi kesalahan sistem.'
      )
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
            <div className="border-2 border-black bg-[#FFF3B0] p-1.5 shadow-[2px_2px_0px_0px_#000]">
              <Activity className="h-5 w-5 text-black" />
            </div>
            <div>
              <h2 className="font-heading text-lg sm:text-xl font-black text-black">
                TAMBAH WASIT / OPERATOR
              </h2>
              <p className="font-body text-xs text-gray-600">
                Buat akun petugas meja wasit & input skor live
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

        {/* Informasi Hak Akses */}
        <div className="mb-4 border-2 border-black bg-[#E8D5FF] p-3 text-xs shadow-[2px_2px_0px_0px_#000] flex gap-2.5 items-start">
          <ShieldCheck className="h-4 w-4 shrink-0 text-black mt-0.5" />
          <p className="text-black font-medium leading-relaxed">
            Akun wasit ini akan langsung terhubung ke akun Anda, dan <strong>hanya dapat mengakses turnamen yang telah Anda buat</strong> untuk mengatur jadwal & menginput skor pertandingan.
          </p>
        </div>

        {/* Notifikasi Error */}
        {errorMessage && (
          <div className="mb-4 flex items-center gap-2 border-2 border-black bg-[#FFD6CC] p-3 text-xs font-bold text-red-800 shadow-[2px_2px_0px_0px_#000]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Form Input */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nama Lengkap */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Lengkap Wasit / Operator *
            </label>
            <input
              {...register('fullName')}
              type="text"
              placeholder="Contoh: Budi Santoso (Wasit 1)"
              className="w-full border-2 border-black p-2.5 font-body text-xs sm:text-sm text-black focus:bg-[#FEF08A] focus:outline-none shadow-[2px_2px_0px_0px_#000]"
            />
            {errors.fullName && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Email Login */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Email Login *
            </label>
            <input
              {...register('email')}
              type="email"
              placeholder="wasit@turnamen.com"
              className="w-full border-2 border-black p-2.5 font-body text-xs sm:text-sm text-black focus:bg-[#FEF08A] focus:outline-none shadow-[2px_2px_0px_0px_#000]"
            />
            {errors.email && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Password Baru *
            </label>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimal 6 karakter"
                className="w-full border-2 border-black p-2.5 pr-10 font-body text-xs sm:text-sm text-black focus:bg-[#FEF08A] focus:outline-none shadow-[2px_2px_0px_0px_#000]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.password.message}
              </p>
            )}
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
              className="inline-flex items-center gap-2 border-2 border-black bg-[#FEF08A] px-5 py-2 font-heading text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] disabled:opacity-50 transition-all"
            >
              <UserPlus className="h-4 w-4" />
              {isSubmitting ? 'Menyimpan...' : 'Buat Akun Wasit'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
