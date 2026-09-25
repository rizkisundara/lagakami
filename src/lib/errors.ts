// src/lib/errors.ts
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'

/**
 * Mengubah berbagai jenis error (Prisma, Zod, Auth, Network) menjadi
 * pesan berbahasa Indonesia yang jelas, detail, dan langsung menunjuk letak kesalahannya.
 */
export function formatErrorMessage(err: unknown): string {
  if (!err) {
    return 'Terjadi kesalahan yang tidak diketahui.'
  }

  // 1. Zod Validation Errors
  if (err instanceof ZodError) {
    const fieldErrors = err.issues.map((e) => {
      const field = e.path.join('.') || 'Data'
      return `• [${field}]: ${e.message}`
    })
    return `Validasi input gagal:\n${fieldErrors.join('\n')}`
  }

  // 2. Prisma Known Request Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        const target = (err.meta?.target as string[])?.join(', ') || 'kolom unik'
        return `Data duplikat: Data pada (${target}) sudah terdaftar di sistem. Silakan gunakan nama atau nilai lain.`
      }
      case 'P2003': {
        const fieldName = (err.meta?.field_name as string) || 'referensi'
        return `Relasi tidak valid: Data referensi terkait (${fieldName}) tidak ditemukan atau sudah dihapus.`
      }
      case 'P2025': {
        return 'Data yang ingin diakses, diubah, atau dihapus tidak ditemukan di database.'
      }
      case 'P2000': {
        return 'Nilai data yang dimasukkan terlalu panjang untuk kolom database.'
      }
      default:
        return `Terjadi kesalahan database (Kode: ${err.code}): ${err.message}`
    }
  }

  // 3. Prisma Validation Error
  if (err instanceof Prisma.PrismaClientValidationError) {
    // Bersihkan stack trace Prisma agar hanya menampilkan pesan esensial
    const cleanMsg = err.message
      .split('\n')
      .filter((line) => line.trim().startsWith('Unknown argument') || line.trim().startsWith('Invalid') || line.trim().startsWith('Argument'))
      .join(' ') || err.message.slice(0, 150)

    return `Kesalahan format data database: ${cleanMsg}`
  }

  // 4. Standard Error
  if (err instanceof Error) {
    return err.message
  }

  // 5. String
  if (typeof err === 'string') {
    return err
  }

  return 'Gagal memproses data. Silakan periksa kembali input Anda atau coba beberapa saat lagi.'
}
