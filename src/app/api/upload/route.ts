import { NextRequest, NextResponse } from 'next/server'
import {
  storageClient,
  DEFAULT_STORAGE_BUCKET,
  deleteStorageFile,
} from '@/lib/storage'

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || 'tournaments'

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'Tidak ada berkas yang dipilih.' },
        { status: 400 }
      )
    }

    // Validasi tipe berkas
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Format berkas tidak didukung. Harap unggah format JPG, PNG, WebP, atau SVG.',
        },
        { status: 400 }
      )
    }

    // Validasi ukuran berkas
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: 'Ukuran berkas melebihi batas maksimal 5 MB.',
        },
        { status: 400 }
      )
    }

    // Ekstrak ekstensi berkas
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
    const randomSuffix = Math.random().toString(36).substring(2, 10)
    const fileName = `${folder}/${Date.now()}-${randomSuffix}.${ext}`

    // Konversi file ke buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Unggah ke Supabase Storage
    const { data: uploadData, error: uploadError } = await storageClient.storage
      .from(DEFAULT_STORAGE_BUCKET)
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: true,
      })

    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError)
      return NextResponse.json(
        {
          success: false,
          error: `Gagal mengunggah berkas ke penyimpanan: ${uploadError.message}`,
        },
        { status: 500 }
      )
    }

    // Dapatkan URL publik berkas
    const { data: publicUrlData } = storageClient.storage
      .from(DEFAULT_STORAGE_BUCKET)
      .getPublicUrl(uploadData.path)

    return NextResponse.json({
      success: true,
      url: publicUrlData.publicUrl,
      fileName,
    })
  } catch (err: unknown) {
    console.error('API Upload error:', err)
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Terjadi kesalahan pada server saat mengunggah berkas.',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const target = body.url || body.path

    if (!target || typeof target !== 'string') {
      return NextResponse.json(
        { success: false, error: 'URL atau path berkas harus disertakan.' },
        { status: 400 }
      )
    }

    const result = await deleteStorageFile(target)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Gagal menghapus berkas dari penyimpanan.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Berkas berhasil dihapus permanen dari penyimpanan.',
    })
  } catch (err: unknown) {
    console.error('API Delete storage error:', err)
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus berkas.',
      },
      { status: 500 }
    )
  }
}
