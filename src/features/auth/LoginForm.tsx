// src/features/auth/LoginForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  async function onSubmit(values: LoginFormValues) {
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })

    if (authError) {
      setError('Email atau password salah. Silakan coba lagi.')
      setIsLoading(false)
      return
    }

    router.push('/admin/dashboard')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Error message */}
      {error && (
        <div className="rounded-base border-2 border-black bg-[#FFD6E0] px-4 py-3 shadow-[2px_2px_0px_0px_#000]">
          <p className="font-body text-sm font-semibold text-black">{error}</p>
        </div>
      )}

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="admin@lagakami.com"
          className="w-full rounded-base border-2 border-black bg-white px-3 py-2.5 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] placeholder:text-gray-400 focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] focus:bg-[#FEF08A]/10 disabled:bg-[#F5F5F5] transition-all"
          disabled={isLoading}
          {...register('email')}
        />
        {errors.email && (
          <p className="mt-1 font-body text-xs font-semibold text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-base border-2 border-black bg-white px-3 py-2.5 pr-10 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] placeholder:text-gray-400 focus:outline-none focus:shadow-[3px_3px_0px_0px_#000] focus:bg-[#FEF08A]/10 disabled:bg-[#F5F5F5] transition-all"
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
          <p className="mt-1 font-body text-xs font-semibold text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-base border-2 border-black bg-[#FEF08A] hover:bg-[#FDE047] px-5 py-3 font-heading text-sm font-black uppercase tracking-widest text-black shadow-[3px_3px_0px_0px_#000] transition-all duration-100 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
      >
        {isLoading ? 'MEMPROSES MASUK...' : 'MASUK KE PORTAL →'}
      </button>

      {/* Switch to Register */}
      <div className="pt-3 text-center border-t-2 border-black/10">
        <p className="font-body text-xs font-bold text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
          Belum memiliki akun?{' '}
          <Link
            href="/register"
            className="font-black text-black underline hover:text-blue-700"
          >
            Daftar di sini
          </Link>
        </p>
      </div>
    </form>
  )
}
