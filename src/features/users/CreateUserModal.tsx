// src/features/users/CreateUserModal.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, UserPlus, AlertCircle, Shield, UserCheck, Eye, EyeOff } from 'lucide-react'
import { handleCreateUser } from './actions'
import { Modal } from '@/components/ui/Modal'

const createUserSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'OPERATOR']),
})

type CreateUserValues = z.infer<typeof createUserSchema>

interface CreateUserModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function CreateUserModal({ isOpen, onClose, onSuccess }: CreateUserModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      role: 'ADMIN',
    },
  })

  const selectedRole = watch('role')

  if (!isOpen) return null

  async function onSubmit(data: CreateUserValues) {
    setIsSubmitting(true)
    setErrorMessage(null)

    const formData = new FormData()
    formData.append('fullName', data.fullName)
    formData.append('email', data.email)
    formData.append('password', data.password)
    formData.append('role', data.role)

    try {
      const res = await handleCreateUser(null, formData)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menambahkan pengguna.')
        setIsSubmitting(false)
        return
      }

      reset()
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
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5">
          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-[#E8D5FF] p-1.5 shadow-[2px_2px_0px_0px_#000]">
              <UserPlus className="h-5 w-5 text-black" />
            </div>
            <h2 className="font-heading text-lg sm:text-xl text-black">
              TAMBAH PENGGUNA BARU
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
          <div className="mb-4 border-2 border-black bg-[#FFD6E0] p-3 text-xs sm:text-sm font-bold text-black shadow-[2px_2px_0px_0px_#000] flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <div className="flex-1">
              <p>{errorMessage}</p>
              {errorMessage.includes('SUPABASE_SERVICE_ROLE_KEY') && (
                <p className="mt-1 font-medium text-xs text-gray-700">
                  Tip: Masukkan <code>SUPABASE_SERVICE_ROLE_KEY</code> Anda dari Supabase Project Settings → API ke dalam file <code>.env</code>.
                </p>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nama Lengkap */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Lengkap *
            </label>
            <input
              type="text"
              placeholder="Contoh: Ahmad Fadilah"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
              {...register('fullName')}
            />
            {errors.fullName && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Alamat Email *
            </label>
            <input
              type="email"
              placeholder="admin@turnamen.id"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
              {...register('email')}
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
              Password Sementara *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimal 6 karakter"
                className="w-full border-2 border-black bg-white px-3 py-2.5 pr-10 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 font-body text-xs font-bold text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Pilihan Role */}
          <div>
            <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Role / Hak Akses *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* SUPER_ADMIN */}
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

              {/* ADMIN */}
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

              {/* OPERATOR */}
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

          {/* Action Buttons */}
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
              className="border-2 border-black bg-[#C1F0DC] px-5 py-2 font-heading text-xs sm:text-sm text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#a8ebcd] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50"
            >
              {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN PENGGUNA'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
