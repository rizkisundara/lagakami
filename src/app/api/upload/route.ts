import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { DEFAULT_STORAGE_BUCKET, getStoragePathFromUrl } from '@/lib/storage'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_MULTIPART_SIZE = MAX_FILE_SIZE + 64 * 1024
const MAX_DELETE_BODY_SIZE = 8 * 1024
const ALLOWED_FOLDERS = new Set(['tournaments/logos', 'expenses', 'payments', 'incomes'])
const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

type Actor = { id: string; role: 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR' }

function response(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

function hasSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).origin === request.nextUrl.origin
  } catch {
    return false
  }
}

async function getActor(request: NextRequest): Promise<{ actor: Actor; supabase: Awaited<ReturnType<typeof createClient>> } | { error: Response }> {
  if (!hasSameOrigin(request)) return { error: response({ success: false, error: 'Permintaan tidak diizinkan.' }, 403) }
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) return { error: response({ success: false, error: 'Silakan masuk kembali.' }, 401) }

    const actor = await prisma.user.findUnique({
      where: { supabaseAuthId: user.id },
      select: { id: true, role: true, isActive: true },
    })
    if (!actor?.isActive) return { error: response({ success: false, error: 'Akses tidak diizinkan.' }, 403) }
    return { actor: { id: actor.id, role: actor.role }, supabase }
  } catch {
    return { error: response({ success: false, error: 'Layanan autentikasi tidak tersedia.' }, 503) }
  }
}

async function readBoundedBody(request: NextRequest, limit: number) {
  if (!request.body) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const body = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength }
  return body
}

function hasValidRasterSignature(type: string, bytes: Uint8Array) {
  if (type === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (type === 'image/png') return bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)
  if (type === 'image/webp') {
    return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  }
  return false
}

function safeStoragePath(path: string) {
  const parts = path.split('/')
  return parts.length >= 3 && parts.slice(0, -1).every(part => /^[a-zA-Z0-9_-]+$/.test(part)) &&
    /^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(parts.at(-1) || '')
}

export async function POST(request: NextRequest) {
  const access = await getActor(request)
  if ('error' in access) return access.error

  try {
    const body = await readBoundedBody(request, MAX_MULTIPART_SIZE)
    if (!body) return response({ success: false, error: 'Ukuran berkas melebihi batas maksimal 5 MB.' }, 413)
    const formData = await new Response(body, {
      headers: { 'content-type': request.headers.get('content-type') || '' },
    }).formData()
    const entry = formData.get('file')
    const folderValue = formData.get('folder')
    const folder = typeof folderValue === 'string' ? folderValue : 'tournaments/logos'
    if (!(entry instanceof File) || !entry.size) return response({ success: false, error: 'Pilih berkas gambar terlebih dahulu.' }, 400)
    if (!ALLOWED_FOLDERS.has(folder)) return response({ success: false, error: 'Tujuan unggahan tidak valid.' }, 400)
    if (entry.size > MAX_FILE_SIZE) return response({ success: false, error: 'Ukuran berkas melebihi batas maksimal 5 MB.' }, 413)

    const extension = MIME_EXTENSIONS[entry.type]
    const bytes = new Uint8Array(await entry.arrayBuffer())
    if (!extension || !hasValidRasterSignature(entry.type, bytes)) {
      return response({ success: false, error: 'Gunakan gambar JPG, PNG, atau WebP yang valid.' }, 415)
    }

    const path = `${folder}/${access.actor.id}/${randomUUID()}.${extension}`
    const { data, error } = await access.supabase.storage.from(DEFAULT_STORAGE_BUCKET).upload(path, bytes, {
      contentType: entry.type,
      upsert: false,
    })
    if (error || !data) return response({ success: false, error: 'Berkas gagal disimpan. Coba lagi.' }, 502)

    const { data: publicData } = access.supabase.storage.from(DEFAULT_STORAGE_BUCKET).getPublicUrl(data.path)
    return response({ success: true, url: publicData.publicUrl, fileName: data.path })
  } catch {
    return response({ success: false, error: 'Berkas gagal diproses. Periksa format dan ukurannya.' }, 400)
  }
}

export async function DELETE(request: NextRequest) {
  const access = await getActor(request)
  if ('error' in access) return access.error
  try {
    const bytes = await readBoundedBody(request, MAX_DELETE_BODY_SIZE)
    if (!bytes) return response({ success: false, error: 'Permintaan terlalu besar.' }, 413)
    const body: unknown = JSON.parse(new TextDecoder().decode(bytes))
    if (!body || typeof body !== 'object') return response({ success: false, error: 'Path berkas tidak valid.' }, 400)
    const target = 'url' in body && typeof body.url === 'string' ? body.url
      : 'path' in body && typeof body.path === 'string' ? body.path : null
    if (!target) return response({ success: false, error: 'Path berkas tidak valid.' }, 400)

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (target.startsWith('http://') || target.startsWith('https://')) {
      if (!supabaseUrl || new URL(target).origin !== new URL(supabaseUrl).origin) {
        return response({ success: false, error: 'Path berkas tidak valid.' }, 400)
      }
    }
    const path = getStoragePathFromUrl(target)
    if (!path || !safeStoragePath(path) || ![...ALLOWED_FOLDERS].some(folder => path.startsWith(folder + '/'))) {
      return response({ success: false, error: 'Path berkas tidak valid.' }, 400)
    }

    const ownerId = path.split('/').at(-2)
    const isAdministrator = access.actor.role === 'ADMIN' || access.actor.role === 'SUPER_ADMIN'
    if (!isAdministrator && ownerId !== access.actor.id) {
      return response({ success: false, error: 'Anda tidak memiliki akses ke berkas ini.' }, 403)
    }

    const { error } = await access.supabase.storage.from(DEFAULT_STORAGE_BUCKET).remove([path])
    if (error) return response({ success: false, error: 'Berkas gagal dihapus. Coba lagi.' }, 502)
    return response({ success: true, message: 'Berkas berhasil dihapus.' })
  } catch {
    return response({ success: false, error: 'Permintaan penghapusan berkas tidak valid.' }, 400)
  }
}
