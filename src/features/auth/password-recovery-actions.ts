'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createRecoveryClient, getRecoveryCallbackUrl } from './password-recovery'

export async function requestPasswordRecovery(email: string) {
  const parsed = z.string().trim().max(254).email().safeParse(email)
  if (!parsed.success) return { error: 'Masukkan alamat email yang valid.' }

  try {
    const callbackUrl = getRecoveryCallbackUrl()
    if (!callbackUrl) return { error: 'Layanan reset kata sandi belum dikonfigurasi.' }

    // A rejected resend must not replace the verifier for a link already sent.
    const cookieWrites: Array<() => void> = []
    const supabase = await createRecoveryClient(write => cookieWrites.push(write))
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: callbackUrl.href,
    })
    if (error?.code === 'over_email_send_rate_limit') {
      return { error: 'Pengiriman email reset sementara dibatasi. Cek kotak masuk dan folder spam sebelum meminta tautan baru. Jika belum ada, coba lagi nanti.' }
    }
    if (error?.status === 429) {
      return { error: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba sekali lagi.' }
    }
    if (error && error.code !== 'user_not_found') {
      return { error: 'Tautan reset belum bisa dikirim. Coba lagi sebentar.' }
    }
    if (!error) cookieWrites.forEach(write => write())
    return { success: true }
  } catch {
    return { error: 'Tautan reset belum bisa dikirim. Coba lagi sebentar.' }
  }
}

export async function updateRecoveryPassword(password: string, confirmation: string) {
  if (!z.string().min(6).max(72).safeParse(password).success || new TextEncoder().encode(password).length > 72) {
    return { error: 'Gunakan minimal 6 karakter. Jika terlalu panjang, pilih kata sandi yang lebih pendek.' }
  }
  if (password !== confirmation) return { error: 'Konfirmasi kata sandi belum sama.' }

  try {
    const supabase = await createRecoveryClient()
    const { data, error: sessionError } = await supabase.auth.getUser()
    if (sessionError || !data.user) {
      return { error: 'Sesi pemulihan sudah berakhir. Minta tautan baru.' }
    }
    const { error } = await supabase.auth.updateUser({ password })
    if (error?.code === 'same_password') return { error: 'Pilih kata sandi yang berbeda dari kata sandi sebelumnya.' }
    if (error?.code === 'weak_password') return { error: 'Kata sandi belum memenuhi kebijakan keamanan. Coba kata sandi yang lebih kuat.' }
    if (error) return { error: 'Kata sandi belum bisa diperbarui. Coba lagi atau minta tautan baru.' }

    // Clear the separate recovery session after a successful password change.
    await supabase.auth.signOut({ scope: 'local' })
  } catch {
    return { error: 'Kata sandi belum bisa diperbarui. Coba lagi atau minta tautan baru.' }
  }

  // Cookie changes rerender the current route. Leave the protected reset page
  // before it tries to read the recovery session we just cleared.
  redirect('/login?reset=berhasil')
}
