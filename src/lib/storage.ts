// src/lib/storage.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'placeholder-key'

export const storageClient = createClient(supabaseUrl, supabaseKey)
export const DEFAULT_STORAGE_BUCKET = process.env.STORAGE_BUCKET || 'tournament-assets'

/**
 * Mengekstrak path relatif file di dalam bucket dari URL publik Supabase Storage.
 * Contoh:
 * https://xxx.supabase.co/storage/v1/object/public/tournament-assets/tournaments/logo.png
 * -> 'tournaments/logo.png'
 */
export function getStoragePathFromUrl(
  url: string,
  bucket: string = DEFAULT_STORAGE_BUCKET
): string | null {
  if (!url) return null

  try {
    const parsed = new URL(url)
    const marker = `/storage/v1/object/public/${bucket}/`
    const idx = parsed.pathname.indexOf(marker)
    if (idx !== -1) {
      return decodeURIComponent(parsed.pathname.slice(idx + marker.length))
    }

    const altMarker = `/storage/v1/object/${bucket}/`
    const altIdx = parsed.pathname.indexOf(altMarker)
    if (altIdx !== -1) {
      return decodeURIComponent(parsed.pathname.slice(altIdx + altMarker.length))
    }

    return null
  } catch {
    // Jika input sudah merupakan relative path (misal: 'tournaments/xxx.png')
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return url
    }
    return null
  }
}

/**
 * Menghapus file secara permanen dari Supabase Storage.
 * Menerima URL publik lengkap atau path relatif.
 */
export async function deleteStorageFile(
  urlOrPath: string,
  bucket: string = DEFAULT_STORAGE_BUCKET
): Promise<{ success: boolean; error?: string }> {
  try {
    const filePath = getStoragePathFromUrl(urlOrPath, bucket) || urlOrPath
    if (!filePath || filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return { success: false, error: 'Path berkas storage tidak valid.' }
    }

    const { error } = await storageClient.storage.from(bucket).remove([filePath])

    if (error) {
      console.error('Supabase storage delete error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err: unknown) {
    console.error('deleteStorageFile error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal menghapus berkas dari storage.',
    }
  }
}
