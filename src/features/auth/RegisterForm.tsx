// src/features/auth/RegisterForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
    email: z.string().email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirmPassword: z.string().min(6, 'Konfirmasi password minimal 6 karakter'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successInfo, setSuccessInfo] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(values: RegisterFormValues) {
    setIsLoading(true)
    setError(null)
    setSuccessInfo(null)

    const supabase = createClient()
    const { data, error: authError } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.fullName,
        },
      },
    })

    if (authError) {
      setError(authError.message || 'Gagal mendaftar. Silakan coba lagi.')
      setIsLoading(false)
      return
    }

    // Jika auto-confirm aktif dan sesi langsung terbentuk
    if (data.session) {
      router.push('/admin/dashboard')
      router.refresh()
      return
    }

    // Jika Supabase membutuhkan konfirmasi email
    if (data.user) {
      setSuccessInfo(
        'Akun berhasil dibuat! Silakan cek email Anda untuk konfirmasi aktivasi atau hubungi Super Admin.'
      )
      setIsLoading(false)
    }
  }

  if (successInfo) {
    return (
      <div className="space-y-4">
        <div className="rounded-base border-2 border-black bg-[#C1F0DC] p-4 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-heading text-base font-black text-black">
                PENDAFTARAN BERHASIL!
              </h3>
              <p className="mt-1 font-body text-sm font-medium text-gray-800">
                {successInfo}
              </p>
            </div>
          </div>
        </div>
        <Link
          href="/login"
          className="block w-full text-center rounded-base border-2 border-black bg-[#FEF08A] hover:bg-[#FDE047] py-3 font-heading text-sm font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          MENUJU HALAMAN LOGIN →
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {/* Error message */}
      {error && (
        <div className="rounded-base border-2 border-black bg-[#FFD6E0] px-4 py-3 shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
          <p className="font-body text-xs sm:text-sm font-bold text-black">{error}</p>
        </div>
      )}

      {/* Nama Lengkap */}
      <div>
        <label
          htmlFor="fullName"
          className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Nama Lengkap *
        </label>
        <input
          id="fullName"
          type="text"
          placeholder="Contoh: Ahmad Fadilah"
          className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] placeholder:text-gray-400 focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] focus:bg-[#FEF08A]/10 disabled:bg-[#F5F5F5] transition-all"
          disabled={isLoading}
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
        <label
          htmlFor="email"
          className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Alamat Email *
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] placeholder:text-gray-400 focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] focus:bg-[#FEF08A]/10 disabled:bg-[#F5F5F5] transition-all"
          disabled={isLoading}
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
        <label
          htmlFor="password"
          className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Password *
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimal 6 karakter"
            className="w-full rounded-base border-2 border-black bg-white px-3 py-2 pr-10 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] placeholder:text-gray-400 focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] focus:bg-[#FEF08A]/10 disabled:bg-[#F5F5F5] transition-all"
            disabled={isLoading}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-600 hover:text-black focus:outline-none transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
            title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 font-body text-xs font-bold text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Konfirmasi Password */}
      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Konfirmasi Password *
        </label>
        <div className="relative">
          <input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Ulangi password"
            className="w-full rounded-base border-2 border-black bg-white px-3 py-2 pr-10 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] placeholder:text-gray-400 focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] focus:bg-[#FEF08A]/10 disabled:bg-[#F5F5F5] transition-all"
            disabled={isLoading}
            {...register('confirmPassword')}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-600 hover:text-black focus:outline-none transition-colors"
            tabIndex={-1}
            aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
            title={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 font-body text-xs font-bold text-red-600">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-base border-2 border-black bg-[#FEF08A] hover:bg-[#FDE047] px-5 py-2.5 sm:py-3 font-heading text-sm font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] transition-all duration-100 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        {isLoading ? 'MENDAFTARKAN...' : 'DAFTAR SEKARANG →'}
      </button>

      {/* Switch to login */}
      <div className="pt-2 text-center border-t-2 border-black/10">
        <p className="font-body text-xs font-bold text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
          Sudah memiliki akun?{' '}
          <Link
            href="/login"
            className="font-black text-black underline hover:text-blue-700"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </form>
  )
}
