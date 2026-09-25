// src/components/tournaments/PublicRegistrationShareBox.tsx
'use client'

import { useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, Check, MessageSquare, ExternalLink, Share2, Sparkles, XCircle, CheckCircle2, AlertTriangle, Loader2, QrCode } from 'lucide-react'
import { toggleTournamentRegistrationAction } from '@/features/tournaments/actions'
import { TournamentQrModal } from '@/components/tournaments/TournamentQrModal'

interface PublicRegistrationShareBoxProps {
  tournamentSlug: string
  tournamentName: string
  isRegistrationOpen?: boolean
  tournamentId?: string
  sportType?: string
  category?: string
  logoUrl?: string | null
}

const emptySubscribe = () => () => {}
const getOrigin = () => (typeof window !== 'undefined' ? window.location.origin : '')
const getServerOrigin = () => ''

export function PublicRegistrationShareBox({
  tournamentSlug,
  tournamentName,
  isRegistrationOpen: initialIsOpen = true,
  tournamentId,
  sportType,
  category,
  logoUrl,
}: PublicRegistrationShareBoxProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(initialIsOpen)
  const [isPending, setIsPending] = useState(false)
  const [showConfirmClose, setShowConfirmClose] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const origin = useSyncExternalStore(emptySubscribe, getOrigin, getServerOrigin)

  const publicUrl = origin
    ? `${origin}/turnamen/${tournamentSlug}/daftar`
    : `/turnamen/${tournamentSlug}/daftar`

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
    }
  }

  async function handleToggle(targetState: boolean) {
    if (!tournamentId) return
    setIsPending(true)
    setError(null)
    try {
      const res = await toggleTournamentRegistrationAction(tournamentId, targetState)
      if (!res.success) {
        throw new Error(res.error || 'Gagal mengubah status pendaftaran.')
      }
      setIsOpen(targetState)
      setShowConfirmClose(false)
      router.refresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengubah status pendaftaran.'
      setError(msg)
    } finally {
      setIsPending(false)
    }
  }

  const shareText = isOpen
    ? `Halo Rekan-rekan! 🏐\n\nPendaftaran turnamen *${tournamentName}* telah resmi dibuka!\n\nDaftarkan tim Anda sekarang juga secara online melalui tautan formulir resmi berikut:\n👉 ${publicUrl}\n\nYuk segera daftarkan tim terbaik Anda sebelum kuota penuh!`
    : `Halo Rekan-rekan! 🏐\n\nInformasi mengenai turnamen *${tournamentName}* dapat dipantau melalui tautan resmi berikut:\n👉 ${publicUrl}`

  const waShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`

  return (
    <>
      <div
        className={`rounded-base border-3 border-black p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000] space-y-3.5 transition-colors ${
          isOpen ? 'bg-[#FEF08A]/70' : 'bg-[#FFD6E0]/60'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="rounded-base border-2 border-black bg-black p-1.5 text-white shadow-[2px_2px_0px_0px_#000]">
              <Share2 size={16} />
            </div>
            <div>
              <h3 className="font-heading text-base font-black text-black flex items-center gap-1.5 uppercase">
                LINK PENDAFTARAN TIM PUBLIK <Sparkles size={14} className="text-black" />
              </h3>
              <p className="font-body text-xs text-gray-800 font-medium">
                {isOpen ? (
                  <>
                    Kirim tautan ini ke calon peserta. Data yang didaftarkan <strong>otomatis terhubung ke akun penyelenggara Anda</strong>!
                  </>
                ) : (
                  <span className="text-red-700 font-bold">
                    ⚠️ Pendaftaran online saat ini sedang DITUTUP. Calon peserta tidak dapat mengisi formulir pendaftaran.
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            {/* Status Badge (Indikator Status) */}
            {isOpen ? (
              <span className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#D4F5C4] px-2.5 py-1 font-heading text-[11px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                <span className="size-2 rounded-full bg-green-600 animate-pulse" />
                Terbuka
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-red-600 px-2.5 py-1 font-heading text-[11px] font-black uppercase text-white shadow-[1px_1px_0px_0px_#000]">
                <span className="size-2 rounded-full bg-white" />
                Ditutup
              </span>
            )}

            {/* Action Toggle Button */}
            {tournamentId && (
              isOpen ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setShowConfirmClose(true)}
                  className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#FFD6E0] px-3 py-1 font-heading text-[11px] font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffb3c6] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] disabled:opacity-50 cursor-pointer transition-all"
                >
                  {isPending ? (
                    <>
                      <Loader2 size={13} className="animate-spin" /> Memproses...
                    </>
                  ) : (
                    <>
                      <XCircle size={13} /> Tutup Pendaftaran
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(true)}
                  className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#D4F5C4] px-3 py-1 font-heading text-[11px] font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#bbf0a7] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] disabled:opacity-50 cursor-pointer transition-all"
                >
                  {isPending ? (
                    <>
                      <Loader2 size={13} className="animate-spin" /> Memproses...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={13} /> Buka Pendaftaran
                    </>
                  )}
                </button>
              )
            )}
          </div>
        </div>

        {/* URL Input & Copy Bar */}
        <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              readOnly
              value={publicUrl}
              onFocus={(e) => e.target.select()}
              className="w-full rounded-base border-2 border-black bg-white px-3.5 py-2 font-mono text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black px-4 py-2 font-body text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                copied
                  ? 'bg-[#D4F5C4] text-black shadow-none'
                  : 'bg-white text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-50 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000]'
              }`}
            >
              {copied ? (
                <>
                  <Check size={14} className="text-green-700" /> Tersalin!
                </>
              ) : (
                <>
                  <Copy size={14} /> Salin Link
                </>
              )}
            </button>

            <a
              href={waShareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black bg-[#25D366] px-4 py-2 font-body text-xs font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000] hover:bg-[#20bd5a] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000]"
            >
              <MessageSquare size={14} /> Kirim ke WhatsApp
            </a>

            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black bg-[#E8D5FF] px-4 py-2 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#d8bbfb] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] cursor-pointer"
            >
              <QrCode size={14} /> QR Code
            </button>

            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              title="Buka halaman pendaftaran"
              className="inline-flex items-center justify-center rounded-base border-2 border-black bg-white p-2 font-body text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-50 hover:translate-x-[1px] hover:translate-y-[1px]"
            >
              <ExternalLink size={15} />
            </a>
          </div>
        </div>

        {error && !showConfirmClose && (
          <div className="rounded-base border-2 border-black bg-red-100 p-2.5 text-xs font-bold text-red-700">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Confirmation Modal: Tutup Pendaftaran */}
      {showConfirmClose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-base border-3 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-base border-2 border-black bg-[#FFD6E0] p-2 shrink-0">
                <AlertTriangle size={24} className="text-black" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-black uppercase text-black">
                  Tutup Pendaftaran Tim?
                </h3>
                <p className="font-body text-xs sm:text-sm text-gray-700 mt-1 font-medium leading-relaxed">
                  Setelah ditutup, formulir pendaftaran publik untuk turnamen{' '}
                  <strong>&quot;{tournamentName}&quot;</strong> tidak akan menerima tim baru. Pengunjung akan melihat status &quot;Pendaftaran Ditutup&quot;.
                </p>
                <p className="font-body text-xs text-gray-500 mt-1.5 italic">
                  *Anda dapat membuka pendaftaran kembali kapan saja.
                </p>
              </div>
            </div>

            {error && (
              <div className="rounded-base border-2 border-black bg-red-100 p-2.5 text-xs font-bold text-red-700">
                ⚠️ {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t-2 border-black">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowConfirmClose(false)}
                className="rounded-base border-2 border-black bg-white px-4 py-2 font-heading text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleToggle(false)}
                className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-red-500 px-4 py-2 font-heading text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-red-600 disabled:opacity-50 cursor-pointer transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Menutup...
                  </>
                ) : (
                  'Ya, Tutup Sekarang'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <TournamentQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        tournamentName={tournamentName}
        tournamentSlug={tournamentSlug}
        sportType={sportType}
        category={category}
        logoUrl={logoUrl}
        initialTab="registration"
      />
    </>
  )
}
