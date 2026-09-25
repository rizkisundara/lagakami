// src/features/users/EditUserModal.tsx
'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Edit2, AlertCircle, Shield, UserCheck } from 'lucide-react'
import type { UserRole } from '@prisma/client'
import { handleUpdateUser } from './actions'
import { Modal } from '@/components/ui/Modal'

const editUserSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'OPERATOR']),
  isActive: z.boolean(),
})

type EditUserValues = z.infer<typeof editUserSchema>

export interface UserToEdit {
  id: string
  fullName: string
  email: string
  role: UserRole
  isActive: boolean
}

interface EditUserModalProps {
  user: UserToEdit | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function EditUserModal({ user, isOpen, onClose, onSuccess }: EditUserModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditUserValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      fullName: '',
      role: 'ADMIN',
      isActive: true,
    },
  })

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
      })
      setErrorMessage(null)
    }
  }, [user, reset])

  const selectedRole = watch('role')

  if (!isOpen || !user) return null

  async function onSubmit(data: EditUserValues) {
    if (!user) return
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await handleUpdateUser(user.id, {
        fullName: data.fullName,
        role: data.role,
        isActive: data.isActive,
      })

      if (!res.success) {
        setErrorMessage(res.error || 'Gagal memperbarui pengguna.')
        setIsSubmitting(false)
        return
      }

      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan sistem.'
      setErrorMessage(msg)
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
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5">
          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-[#B8E1FF] p-1.5 shadow-[2px_2px_0px_0px_#000]">
              <Edit2 className="h-5 w-5 text-black" />
            </div>
            <h2 className="font-heading text-lg sm:text-xl text-black">
              EDIT DATA PENGGUNA
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-black bg-white p-1 hover:bg-[#FFD6E0] shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5"
          >
            <X className="h-5 w-5 text-black" />
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-4 border-2 border-black bg-[#FFD6E0] p-3 text-xs sm:text-sm font-bold text-black shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <p>{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email (Read only) */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-gray-500">
              Alamat Email (Permanen)
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full border-2 border-black bg-gray-100 px-3 py-2.5 font-body text-sm font-medium text-gray-600 shadow-[2px_2px_0px_0px_#000] cursor-not-allowed"
            />
          </div>

          {/* Nama Lengkap */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Lengkap *
            </label>
            <input
              type="text"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
              {...register('fullName')}
            />
            {errors.fullName && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Role */}
          <div>
            <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Role / Hak Akses *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setValue('role', 'SUPER_ADMIN')}
                className={`border-2 border-black p-2.5 text-left transition-all ${
                  selectedRole === 'SUPER_ADMIN'
                    ? 'bg-[#E8D5FF] font-bold shadow-[3px_3px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs uppercase">Super Admin</span>
                  {selectedRole === 'SUPER_ADMIN' && <Shield className="h-3.5 w-3.5 text-black" />}
                </div>
                <p className="mt-0.5 text-[11px] text-gray-600">Akses Penuh</p>
              </button>

              <button
                type="button"
                onClick={() => setValue('role', 'ADMIN')}
                className={`border-2 border-black p-2.5 text-left transition-all ${
                  selectedRole === 'ADMIN'
                    ? 'bg-[#B8E1FF] font-bold shadow-[3px_3px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs uppercase">Admin</span>
                  {selectedRole === 'ADMIN' && <UserCheck className="h-3.5 w-3.5 text-black" />}
                </div>
                <p className="mt-0.5 text-[11px] text-gray-600">Kelola Turnamen</p>
              </button>

              <button
                type="button"
                onClick={() => setValue('role', 'OPERATOR')}
                className={`border-2 border-black p-2.5 text-left transition-all ${
                  selectedRole === 'OPERATOR'
                    ? 'bg-[#FFF3B0] font-bold shadow-[3px_3px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs uppercase">Operator</span>
                  {selectedRole === 'OPERATOR' && <UserCheck className="h-3.5 w-3.5 text-black" />}
                </div>
                <p className="mt-0.5 text-[11px] text-gray-600">Skor & Lapangan</p>
              </button>
            </div>
          </div>

          {/* Status Keaktifan */}
          <div className="pt-2">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                className="h-5 w-5 border-2 border-black rounded-none text-black focus:ring-0 cursor-pointer"
                {...register('isActive')}
              />
              <span className="font-body text-sm font-bold text-black">
                Akun Aktif (Bisa login ke sistem)
              </span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-black mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-2 border-black bg-white px-4 py-2 font-body text-xs sm:text-sm font-bold shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 active:translate-x-0.5 active:translate-y-0.5"
            >
              BATAL
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="border-2 border-black bg-[#B8E1FF] px-5 py-2 font-heading text-xs sm:text-sm text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#9ed4fb] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50"
            >
              {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
