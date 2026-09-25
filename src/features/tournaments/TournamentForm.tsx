// src/features/tournaments/TournamentForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { generateSlug } from '@/lib/utils'
import { tournamentSchema, type TournamentFormValues } from '@/validators/tournament.schema'
import { ImageUpload } from '@/components/ui/ImageUpload'
import { createTournamentAction, updateTournamentAction, deleteTournamentLogoAction } from './actions'
import { DeleteTournamentButton } from './DeleteTournamentButton'

interface TournamentFormProps {
  initialData?: Partial<TournamentFormValues> & { id?: string }
  isEditing?: boolean
}

export function TournamentForm({ initialData, isEditing = false }: TournamentFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TournamentFormValues>({
    resolver: zodResolver(tournamentSchema),
    defaultValues: {
      name: initialData?.name ?? '',
      slug: initialData?.slug ?? '',
      logoUrl: initialData?.logoUrl ?? '',
      category: initialData?.category ?? 'PUTRA',
      sportType: initialData?.sportType ?? 'VOLLEYBALL',
      location: initialData?.location ?? '',
      venueName: initialData?.venueName ?? '',
      startDate: initialData?.startDate ? new Date(initialData.startDate).toISOString().split('T')[0] : '',
      endDate: initialData?.endDate ? new Date(initialData.endDate).toISOString().split('T')[0] : '',
      organizerName: initialData?.organizerName ?? '',
      organizerContact: initialData?.organizerContact ?? '',
      courtCount: initialData?.courtCount ?? 1,
      registrationFee: initialData?.registrationFee ?? 0,
      requirePaymentForDraw: initialData?.requirePaymentForDraw ?? false,
      bestOf: initialData?.bestOf ?? 3,
      pointsPerSet: initialData?.pointsPerSet ?? 25,
      pointsFinalSet: initialData?.pointsFinalSet ?? 15,
      deuceEnabled: initialData?.deuceEnabled ?? true,
      enableThirdPlace: initialData?.enableThirdPlace ?? false,
      status: initialData?.status ?? 'DRAFT',
      isRegistrationOpen: initialData?.isRegistrationOpen ?? true,
      isPublished: initialData?.isPublished ?? false,
      description: initialData?.description ?? '',
    },
  })

  const logoUrl = watch('logoUrl')

  // State untuk format tampilan Rupiah (ribuan dengan titik)
  const [displayFee, setDisplayFee] = useState<string>(() => {
    const fee = initialData?.registrationFee
    return fee && fee > 0 ? new Intl.NumberFormat('id-ID').format(fee) : ''
  })

  // Format otomatis ke Rupiah (cth: 1.000, 50.000, 1.000.000)
  function handleFeeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, '')
    const num = raw ? parseInt(raw, 10) : 0
    setValue('registrationFee', num, { shouldValidate: true })
    setDisplayFee(raw ? new Intl.NumberFormat('id-ID').format(num) : '')
  }

  // Auto-generate slug when name changes (only in create mode)
  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setValue('name', val, { shouldValidate: true })
    if (!isEditing) {
      setValue('slug', generateSlug(val), { shouldValidate: true })
    }
  }

  // Handler untuk menghapus logo secara permanen baik dari DB maupun storage
  async function handleLogoDeletePermanently(url: string) {
    if (isEditing && initialData?.id && initialData.logoUrl === url) {
      await deleteTournamentLogoAction(initialData.id)
      setValue('logoUrl', '', { shouldValidate: true })
    } else {
      const res = await fetch('/api/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Gagal menghapus logo dari penyimpanan.')
      }
      setValue('logoUrl', '', { shouldValidate: true })
    }
  }

  async function onSubmit(values: TournamentFormValues) {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      if (isEditing && initialData?.id) {
        await updateTournamentAction(initialData.id, values)
        router.push(`/admin/tournaments/${initialData.id}`)
      } else {
        const res = await createTournamentAction(values)
        router.push(`/admin/tournaments/${res.id}`)
      }
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan turnamen.')
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      {errorMessage && (
        <div className="border-2 border-black bg-[#FFD6E0] p-4 nb-shadow-sm">
          <p className="font-body text-sm font-bold text-black">{errorMessage}</p>
        </div>
      )}

      {/* 1. INFORMASI UMUM */}
      <div className="border-2 border-black bg-white p-5 sm:p-6 nb-shadow">
        <div className="mb-4 border-b-2 border-black pb-2">
          <h2 className="font-heading text-lg sm:text-xl text-black">1. INFORMASI UMUM</h2>
          <p className="font-body text-xs sm:text-sm text-gray-600">Nama, slug publik, dan kategori turnamen</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Nama */}
          <div className="sm:col-span-2">
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Turnamen *
            </label>
            <input
              type="text"
              placeholder="Contoh: Turnamen Voli Antar Desa 2026"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
              {...register('name')}
              onChange={handleNameChange}
            />
            {errors.name && <p className="mt-1 text-xs font-bold text-red-600">{errors.name.message}</p>}
          </div>

          {/* Slug URL */}
          <div className="sm:col-span-2">
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Slug URL Publik (Unik) *
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center">
              <span className="border-2 border-black sm:border-r-0 bg-[#F5F5F5] px-3 py-2.5 font-mono text-xs text-gray-600">
                /turnamen/
              </span>
              <input
                type="text"
                placeholder="voli-antar-desa-2026"
                className="flex-1 border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
                {...register('slug')}
              />
            </div>
            {errors.slug && <p className="mt-1 text-xs font-bold text-red-600">{errors.slug.message}</p>}
          </div>

          {/* Logo / Poster Turnamen */}
          <div className="sm:col-span-2">
            <ImageUpload
              value={logoUrl}
              onChange={(url) => setValue('logoUrl', url || '', { shouldValidate: true })}
              onDeletePermanently={handleLogoDeletePermanently}
              folder="tournaments/logos"
              label="Logo / Poster Turnamen (Opsional)"
              description="Unggah foto/logo dari galeri HP atau komputer Anda (JPG, PNG, WebP maks. 5MB)."
            />
            {errors.logoUrl && (
              <p className="mt-1 text-xs font-bold text-red-600">{errors.logoUrl.message}</p>
            )}
          </div>

          {/* Cabor (Sport Type) */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Cabang Olahraga *
            </label>
            <select
              className="w-full border-2 border-black bg-[#FFF3B0] px-3 py-2.5 font-body text-base font-bold shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('sportType')}
            >
              <option value="VOLLEYBALL">Bola Voli (Utama)</option>
              <option value="BADMINTON">Badminton (Bulu Tangkis)</option>
              <option value="FUTSAL">Futsal</option>
              <option value="BASKETBALL">Bola Basket</option>
              <option value="TABLE_TENNIS">Tenis Meja</option>
              <option value="CUSTOM">Custom</option>
            </select>
          </div>

          {/* Kategori */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Kategori Peserta *
            </label>
            <select
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-bold shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('category')}
            >
              <option value="PUTRA">Putra</option>
              <option value="PUTRI">Putri</option>
              <option value="CAMPURAN">Campuran</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. WAKTU, LOKASI & KONTAK */}
      <div className="border-2 border-black bg-white p-5 sm:p-6 nb-shadow">
        <div className="mb-4 border-b-2 border-black pb-2">
          <h2 className="font-heading text-lg sm:text-xl text-black">2. WAKTU, LOKASI & KONTAK</h2>
          <p className="font-body text-xs sm:text-sm text-gray-600">Jadwal pelaksanaan, tempat pertandingan, dan nomor WhatsApp panitia</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Tanggal Mulai
            </label>
            <input
              type="date"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('startDate')}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Tanggal Selesai
            </label>
            <input
              type="date"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('endDate')}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Venue / Gedung
            </label>
            <input
              type="text"
              placeholder="Contoh: GOR LAGAKAMI"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('venueName')}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Daerah / Wilayah
            </label>
            <input
              type="text"
              placeholder="Contoh: Kota Bandung"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('location')}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Jumlah Lapangan
            </label>
            <input
              type="number"
              min="1"
              max="20"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('courtCount', { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              No. WhatsApp / Kontak Panitia (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: 081234567890"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('organizerContact')}
            />
            {errors.organizerContact && (
              <p className="mt-1 text-xs font-bold text-red-600">{errors.organizerContact.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Nama Penyelenggara (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Karang Taruna / PBVSI / Panitia Desa"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('organizerName')}
            />
            {errors.organizerName && (
              <p className="mt-1 text-xs font-bold text-red-600">{errors.organizerName.message}</p>
            )}
            <p className="mt-1 font-body text-[11px] text-gray-500">
              Jika diisi, akan ditampilkan di halaman publik turnamen sebagai &quot;Diselenggarakan oleh: [Nama Penyelenggara]&quot;.
            </p>
          </div>
        </div>
      </div>

      {/* 3. ATURAN SKOR & FORMAT */}
      <div className="border-2 border-black bg-[#E8D5FF] p-5 sm:p-6 nb-shadow">
        <div className="mb-4 border-b-2 border-black pb-2">
          <h2 className="font-heading text-lg sm:text-xl text-black">3. ATURAN SKOR & PERTANDINGAN</h2>
          <p className="font-body text-xs sm:text-sm text-black/70">Aturan set, target poin, dan deuce</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Format Set (Best-Of)
            </label>
            <select
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-bold shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('bestOf', { valueAsNumber: true })}
            >
              <option value="1">1 Set Langsung</option>
              <option value="3">Best of 3 (Menang 2 Set)</option>
              <option value="5">Best of 5 (Menang 3 Set)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Target Poin Set Biasa
            </label>
            <input
              type="number"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('pointsPerSet', { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Target Poin Set Penentu
            </label>
            <input
              type="number"
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('pointsFinalSet', { valueAsNumber: true })}
            />
          </div>

          <div className="sm:col-span-3 flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer font-body text-sm font-bold">
              <input
                type="checkbox"
                className="h-5 w-5 border-2 border-black rounded-none"
                {...register('deuceEnabled')}
              />
              Aktifkan Deuce (Selisih 2 Poin)
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-body text-sm font-bold">
              <input
                type="checkbox"
                className="h-5 w-5 border-2 border-black rounded-none"
                {...register('enableThirdPlace')}
              />
              Ada Perebutan Juara 3
            </label>
          </div>
        </div>
      </div>

      {/* 4. PEMBAYARAN & STATUS PUBLIKASI */}
      <div className="border-2 border-black bg-white p-5 sm:p-6 nb-shadow">
        <div className="mb-4 border-b-2 border-black pb-2">
          <h2 className="font-heading text-lg sm:text-xl text-black">4. BIAYA & PUBLIKASI</h2>
          <p className="font-body text-xs sm:text-sm text-gray-600">Biaya pendaftaran dan status akses publik</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Biaya Pendaftaran Tim
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-0 top-0 bottom-0 flex items-center justify-center border-r-2 border-black bg-[#FFF3B0] px-3 font-heading text-sm font-bold text-black select-none">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Contoh: 500.000"
                value={displayFee}
                onChange={handleFeeChange}
                className="w-full border-2 border-black bg-white pl-14 pr-3 py-2.5 font-body text-base font-bold shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[4px_4px_0px_0px_#000]"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="font-body text-xs font-medium text-gray-600">
                {displayFee ? (
                  <span className="inline-block border border-black bg-[#C1F0DC] px-2 py-0.5 text-black font-bold shadow-[1px_1px_0px_0px_#000]">
                    Terformat: Rp {displayFee}
                  </span>
                ) : (
                  <span className="text-gray-500">Gratis (Rp 0) jika dikosongkan</span>
                )}
              </span>
              {errors.registrationFee && (
                <p className="font-body text-xs font-bold text-red-600">
                  {errors.registrationFee.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center space-y-3 pt-2">
            <label className="flex items-center gap-2 cursor-pointer font-body text-sm font-bold">
              <input
                type="checkbox"
                className="h-5 w-5 border-2 border-black rounded-none"
                {...register('requirePaymentForDraw')}
              />
              Hanya tim yang LUNAS yang boleh ikut undian bagan
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-body text-sm font-bold bg-[#D4F5C4] border-2 border-black p-2">
              <input
                type="checkbox"
                className="h-5 w-5 border-2 border-black rounded-none"
                {...register('isPublished')}
              />
              Publikasikan ke Halaman Publik (Dapat Dilihat Penonton)
            </label>
          </div>

          {/* Status Turnamen */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Status Turnamen
            </label>
            <select
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none cursor-pointer"
              {...register('status')}
            >
              <option value="DRAFT">Draft (Persiapan Panitia)</option>
              <option value="ACTIVE">Aktif (Turnamen Berjalan)</option>
              <option value="COMPLETED">Selesai (Pertandingan Usai)</option>
              <option value="ARCHIVED">Diarsipkan</option>
            </select>
            <p className="mt-1 font-body text-xs text-gray-500">
              Menentukan fase turnamen di sistem dan tab filter daftar turnamen.
            </p>
          </div>

          {/* Saklar Pendaftaran Tim Online */}
          <div>
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Akses Pendaftaran Publik
            </label>
            <div className="rounded-base border-2 border-black p-3 bg-[#FEF08A]/60 space-y-1">
              <label className="flex items-center gap-2.5 cursor-pointer font-body text-sm font-bold text-black">
                <input
                  type="checkbox"
                  className="h-5 w-5 border-2 border-black rounded-none cursor-pointer"
                  {...register('isRegistrationOpen')}
                />
                Buka Pendaftaran Tim Online
              </label>
              <p className="text-xs text-gray-700 pl-7 font-medium">
                Hapus centang untuk <strong>menutup pendaftaran</strong> saat kuota tim telah terpenuhi atau batas waktu registrasi telah berakhir.
              </p>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
              Deskripsi / Keterangan Turnamen
            </label>
            <textarea
              rows={3}
              placeholder="Deskripsi singkat mengenai aturan khusus, hadiah, atau info penting..."
              className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              {...register('description')}
            />
          </div>
        </div>
      </div>

      {/* 5. ZONA BERBAHAYA (HAPUS TURNAMEN - HANYA DI MODE EDIT) */}
      {isEditing && initialData?.id && (
        <div className="rounded-base border-3 border-black bg-red-50 p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] space-y-3">
          <div className="border-b-2 border-red-300 pb-2">
            <h3 className="font-heading text-base font-black text-red-700 uppercase">
              ZONA BERBAHAYA (DANGER ZONE)
            </h3>
            <p className="font-body text-xs text-red-600 font-medium">
              Menghapus turnamen ini akan mengarsipkan seluruh data bagan, jadwal pertandingan, dan pendaftaran tim.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div>
              <p className="font-body text-xs font-bold text-black">
                Hapus turnamen &quot;{initialData.name}&quot;
              </p>
              <p className="font-body text-[11px] text-gray-600">
                Turnamen yang dihapus tidak akan ditampilkan lagi di halaman publik maupun portal admin.
              </p>
            </div>
            <DeleteTournamentButton
              tournamentId={initialData.id}
              tournamentName={initialData.name || 'Turnamen Ini'}
              variant="danger-zone"
              redirectTo="/admin/tournaments"
            />
          </div>
        </div>
      )}

      {/* BUTTONS */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="min-h-[48px] border-2 border-black bg-white px-6 py-3 font-body text-sm font-bold uppercase tracking-wide text-black shadow-[4px_4px_0px_0px_#000] transition-all hover:bg-gray-100 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[48px] border-2 border-black bg-black px-8 py-3 font-body text-sm font-bold uppercase tracking-wide text-white shadow-[4px_4px_0px_0px_#000] transition-all hover:bg-gray-900 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-50"
        >
          {isSubmitting ? 'MENYIMPAN...' : isEditing ? 'SIMPAN PERUBAHAN →' : 'BUAT TURNAMEN →'}
        </button>
      </div>
    </form>
  )
}
