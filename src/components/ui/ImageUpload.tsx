// src/components/ui/ImageUpload.tsx
'use client'

import { useState, useRef, ChangeEvent, DragEvent } from 'react'
import { UploadCloud, X, Loader2, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react'

interface ImageUploadProps {
  value?: string | null
  onChange: (url: string | null) => void
  folder?: string
  label?: string
  description?: string
  disabled?: boolean
  onDeletePermanently?: (url: string) => Promise<void>
}

export function ImageUpload({
  value,
  onChange,
  folder = 'tournaments',
  label = 'Logo / Poster Turnamen',
  description = 'Unggah gambar format JPG, PNG, atau WebP (maks. 5MB).',
  disabled = false,
  onDeletePermanently,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [uploadSuccessNotice, setUploadSuccessNotice] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (disabled || isUploading) return
    setErrorMessage(null)

    // Validasi tipe berkas
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Format berkas tidak didukung. Harap pilih gambar JPG, PNG, atau WebP.')
      return
    }

    // Validasi ukuran berkas (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Ukuran berkas terlalu besar. Maksimal ukuran gambar adalah 5 MB.')
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Gagal mengunggah berkas ke server.')
      }

      onChange(data.url)
      setUploadSuccessNotice(true)
      setTimeout(() => {
        setUploadSuccessNotice(false)
      }, 3000)
    } catch (err: unknown) {
      console.error('Upload component error:', err)
      setErrorMessage(err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah berkas.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled && !isUploading) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (disabled || isUploading) return
    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const handleRemove = () => {
    if (disabled || isUploading || isDeleting || !value) return
    setIsConfirmingDelete(true)
  }

  const executeDelete = async () => {
    if (!value) return
    setIsDeleting(true)
    setErrorMessage(null)

    try {
      if (onDeletePermanently) {
        await onDeletePermanently(value)
      } else {
        const res = await fetch('/api/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: value }),
        })

        const data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Gagal menghapus berkas dari penyimpanan.')
        }
      }

      onChange(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setIsConfirmingDelete(false)
    } catch (err: unknown) {
      console.error('Image delete error:', err)
      setErrorMessage(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus berkas.'
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <label className="block font-body text-xs font-bold uppercase tracking-wider text-black">
          {label}
        </label>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        onChange={handleInputChange}
        disabled={disabled || isUploading || isDeleting}
        className="hidden"
      />

      {value ? (
        /* Preview State */
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-base border-2 border-black bg-[#FFFDF0] p-4 shadow-[3px_3px_0px_0px_#000]">
          <div className="relative size-20 sm:size-24 rounded-base border-2 border-black bg-white overflow-hidden shrink-0 shadow-[2px_2px_0px_0px_#000]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Pratinjau Logo"
              className="size-full object-cover"
            />
          </div>

          <div className="space-y-2.5 flex-1 min-w-0">
            {uploadSuccessNotice && (
              <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-green-700 animate-in fade-in duration-300">
                <CheckCircle2 size={15} className="shrink-0 text-black fill-green-400" />
                <span>Foto Berhasil Diunggah</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || isUploading || isDeleting}
                className="rounded-base border-2 border-black bg-white px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-50"
              >
                Ganti Foto
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || isUploading || isDeleting}
                className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#FFD6E0] px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-red-200 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" /> Menghapus...
                  </>
                ) : (
                  <>
                    <X size={13} /> Hapus Foto
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty / Upload Dropzone State */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (!disabled && !isUploading) {
              fileInputRef.current?.click()
            }
          }}
          className={`relative rounded-base border-2 border-dashed p-6 text-center transition-all cursor-pointer select-none ${
            isDragging
              ? 'border-black bg-[#B8F5E6] shadow-[4px_4px_0px_0px_#000]'
              : 'border-black bg-[#FFFDF0]/80 hover:bg-[#FFFDF0] hover:shadow-[3px_3px_0px_0px_#000]'
          } ${disabled || isUploading ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center space-y-2 py-3">
              <Loader2 size={32} className="animate-spin text-black" />
              <p className="font-heading text-xs font-bold text-black uppercase">
                Mengunggah foto...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="flex size-12 items-center justify-center rounded-base border-2 border-black bg-[#FEF08A] shadow-[2px_2px_0px_0px_#000]">
                <UploadCloud size={24} className="text-black" />
              </div>
              <div>
                <p className="font-heading text-xs sm:text-sm font-black uppercase text-black">
                  Klik untuk pilih foto atau seret ke sini
                </p>
                <p className="font-body text-[11px] text-gray-600 mt-0.5">
                  {description}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="flex items-center gap-1.5 rounded-sm border-2 border-black bg-[#FFD6E0] p-2 text-xs font-body font-bold text-black shadow-[2px_2px_0px_0px_#000]">
          <AlertCircle size={14} className="shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Gambar (Neo-Brutalist) */}
      {isConfirmingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-base border-3 border-black bg-white p-5 shadow-[6px_6px_0px_0px_#000] space-y-3">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <div className="flex items-center gap-2">
                <div className="border-2 border-black bg-[#FFD6E0] p-1.5 shadow-[2px_2px_0px_0px_#000]">
                  <AlertCircle size={18} className="text-red-600" />
                </div>
                <h4 className="font-heading text-sm font-black uppercase text-black">
                  Hapus Berkas Gambar
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                disabled={isDeleting}
                className="border border-black p-1 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>

            <p className="font-body text-xs text-gray-700 leading-relaxed">
              Apakah Anda yakin ingin menghapus gambar ini secara permanen dari penyimpanan berkas?
            </p>

            <div className="flex items-center justify-end gap-2 border-t-2 border-black pt-3">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                disabled={isDeleting}
                className="border-2 border-black bg-white px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={executeDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-[#FFD6E0] px-4 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-red-200 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? <Loader2 size={13} className="animate-spin" /> : null}
                <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
