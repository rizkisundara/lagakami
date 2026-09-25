// src/features/teams/RegisterTeamModal.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Plus,
  X,
  Zap,
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  Phone,
  User,
  Users,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react'
import { Modal } from '@/components/ui/Modal'

import {
  tournamentTeamRegistrationSchema,
  type TournamentTeamRegistrationValues,
} from '@/validators/registration.schema'
import { registerTeamAction, batchRegisterTeamsAction } from './actions'
import { detectTeamAffiliation } from '@/lib/bracket-separation'

export interface AvailableTeamItem {
  id: string
  name: string
  groupName?: string | null
  logoUrl?: string | null
  region?: string | null
  captainName?: string | null
  picName?: string | null
  picWhatsapp?: string | null
  club?: { id: string; name: string; shortName?: string | null } | null
}

interface RegisterTeamModalProps {
  tournamentId: string
  availableTeams: AvailableTeamItem[]
}

export function RegisterTeamModal({
  tournamentId,
  availableTeams,
}: RegisterTeamModalProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'quick' | 'form'>('quick')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TournamentTeamRegistrationValues>({
    resolver: zodResolver(tournamentTeamRegistrationSchema),
    defaultValues: {
      tournamentId,
      teamId: '',
      picName: '',
      picWhatsapp: '',
      picWhatsappAlt: '',
      seedNumber: null,
      adminNotes: '',
    },
  })

  const currentSelectedTeamId = watch('teamId')
  const currentTeam = availableTeams.find((t) => t.id === currentSelectedTeamId)

  // Filter available teams by search query
  const filteredTeams = availableTeams.filter((team) => {
    const q = searchQuery.toLowerCase()
    const matchName = team.name.toLowerCase().includes(q)
    const matchGroup = team.groupName?.toLowerCase().includes(q) || false
    const matchPic = team.picName?.toLowerCase().includes(q) || false
    const matchRegion = team.region?.toLowerCase().includes(q) || false
    return matchName || matchGroup || matchPic || matchRegion
  })

  // Select team in the detail form and auto-populate PIC & WhatsApp
  function handleSelectTeamForForm(teamId: string) {
    setValue('teamId', teamId, { shouldValidate: true })
    const team = availableTeams.find((t) => t.id === teamId)
    if (team) {
      setValue('picName', team.picName || team.captainName || '')
      setValue('picWhatsapp', team.picWhatsapp || '')
    }
  }

  // Quick register a single team (1-click)
  async function handleQuickRegisterSingle(team: AvailableTeamItem) {
    if (!team.picWhatsapp || !team.picName) {
      // Switch to form so user can fill in the missing PIC data
      handleSelectTeamForForm(team.id)
      setActiveTab('form')
      setErrorMessage(
        `Tim "${team.name}" belum memiliki PIC/WhatsApp. Lengkapi kontak PIC di bawah.`
      )
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const res = await registerTeamAction({
        tournamentId,
        teamId: team.id,
        picName: team.picName,
        picWhatsapp: team.picWhatsapp,
        seedNumber: null,
        adminNotes: null,
      })
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal mendaftarkan tim.')
        return
      }
      setSuccessMessage(`Tim ${team.name} berhasil didaftarkan!`)
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mendaftarkan tim.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Batch register multiple selected teams
  async function handleBatchRegister() {
    if (selectedTeamIds.length === 0) return

    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const res = await batchRegisterTeamsAction(tournamentId, selectedTeamIds)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal mendaftarkan tim terpilih.')
        return
      }
      setSelectedTeamIds([])
      setSuccessMessage(`Berhasil mendaftarkan ${res.count} tim sekaligus ke turnamen!`)
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mendaftarkan tim terpilih.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Toggle selection for batch registration
  function toggleTeamSelection(teamId: string) {
    setSelectedTeamIds((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    )
  }

  function toggleSelectAll() {
    if (selectedTeamIds.length === filteredTeams.length) {
      setSelectedTeamIds([])
    } else {
      setSelectedTeamIds(filteredTeams.map((t) => t.id))
    }
  }

  // Detail Form Submit
  async function onFormSubmit(values: TournamentTeamRegistrationValues) {
    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const res = await registerTeamAction(values)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal mendaftarkan tim.')
        return
      }
      reset()
      setSuccessMessage('Tim berhasil didaftarkan ke turnamen!')
      router.refresh()
      setTimeout(() => {
        setIsOpen(false)
      }, 600)
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mendaftarkan tim.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(true)
          setErrorMessage(null)
          setSuccessMessage(null)
        }}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-black bg-black px-4 py-2 font-body text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
      >
        <Plus size={16} /> + Daftarkan Tim
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div
          className="relative w-full max-w-2xl border-4 border-black bg-white p-5 sm:p-6 nb-shadow-xl my-6 max-h-[92vh] overflow-y-auto cursor-auto select-auto"
          onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between border-b-2 border-black pb-3">
              <div>
                <h3 className="font-heading text-xl sm:text-2xl font-black text-black">
                  DAFTARKAN TIM KE TURNAMEN
                </h3>
                <p className="font-body text-xs text-gray-600 mt-0.5">
                  Tersedia {availableTeams.length} tim terdaftar siap dipilih
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="border-2 border-black bg-white p-1.5 hover:bg-[#FFD6E0] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Notification Messages */}
            {errorMessage && (
              <div className="mb-4 flex items-center gap-2 border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
                <AlertCircle size={16} className="shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 flex items-center gap-2 border-2 border-black bg-[#D4F5C4] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
                <CheckCircle2 size={16} className="shrink-0 text-green-700" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Mode Switch Tabs */}
            <div className="mb-5 flex border-2 border-black bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('quick')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 font-body text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'quick'
                    ? 'border-2 border-black bg-[#FFF3B0] text-black shadow-[2px_2px_0px_0px_#000]'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                <Zap size={15} /> ⚡ Pilih Cepat dari Master Tim ({availableTeams.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('form')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 font-body text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'form'
                    ? 'border-2 border-black bg-[#FFF3B0] text-black shadow-[2px_2px_0px_0px_#000]'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                <FileText size={15} /> 📝 Form Detail / Kustom
              </button>
            </div>

            {/* TAB 1: QUICK ENROLLMENT (1-CLICK & BATCH) */}
            {activeTab === 'quick' && (
              <div className="space-y-4">
                {/* Search Bar & Select All */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Cari tim atau klub..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full border-2 border-black bg-white pl-9 pr-3 py-2 font-body text-xs font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                    />
                    <Search size={15} className="absolute left-3 top-2.5 text-gray-500" />
                  </div>

                  {filteredTeams.length > 0 && (
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="inline-flex items-center justify-center gap-1.5 border-2 border-black bg-white px-3 py-2 font-body text-xs font-bold text-black hover:bg-gray-100 shadow-[2px_2px_0px_0px_#000]"
                    >
                      {selectedTeamIds.length === filteredTeams.length ? (
                        <>
                          <CheckSquare size={14} /> Batalkan Pilihan
                        </>
                      ) : (
                        <>
                          <Square size={14} /> Pilih Semua ({filteredTeams.length})
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Batch Action Bar */}
                {selectedTeamIds.length > 0 && (
                  <div className="flex items-center justify-between border-2 border-black bg-[#C1F0DC] p-3 shadow-[2px_2px_0px_0px_#000]">
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-xs font-black uppercase text-black">
                        {selectedTeamIds.length} Tim Terpilih
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleBatchRegister}
                      className="inline-flex items-center gap-1.5 border-2 border-black bg-black px-4 py-1.5 font-body text-xs font-bold uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-900 disabled:opacity-50"
                    >
                      {isSubmitting ? 'Memproses...' : `Daftarkan ${selectedTeamIds.length} Tim Sekaligus →`}
                    </button>
                  </div>
                )}

                {/* Available Teams List */}
                {availableTeams.length === 0 ? (
                  <div className="border-2 border-dashed border-black bg-gray-50 p-8 text-center space-y-2">
                    <Users size={36} className="mx-auto text-gray-400" />
                    <p className="font-body text-sm font-bold text-black">
                      Semua tim di daftar master sudah terdaftar pada turnamen ini.
                    </p>
                    <p className="font-body text-xs text-gray-500">
                      Atau belum ada tim baru yang ditambahkan di menu Master Tim.
                    </p>
                    <a
                      href="/admin/clubs"
                      className="inline-block mt-2 border-2 border-black bg-[#FFF3B0] px-4 py-1.5 font-body text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px]"
                    >
                      Kelola Tim di Menu Master Tim →
                    </a>
                  </div>
                ) : filteredTeams.length === 0 ? (
                  <div className="border-2 border-dashed border-black p-6 text-center text-xs text-gray-500">
                    Tidak ditemukan tim dengan kata kunci &quot;{searchQuery}&quot;.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                    {filteredTeams.map((team) => {
                      const isSelected = selectedTeamIds.includes(team.id)
                      const hasPic = Boolean(team.picName && team.picWhatsapp)
                      const autoAff = detectTeamAffiliation(team.name, team.groupName)
                      const isAutoDetected =
                        !team.groupName &&
                        autoAff.toLowerCase() !== team.name.trim().toLowerCase()

                      return (
                        <div
                          key={team.id}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-black p-3 transition-all ${
                            isSelected ? 'bg-[#FFF3B0]/60' : 'bg-white hover:bg-gray-50'
                          } shadow-[2px_2px_0px_0px_#000]`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleTeamSelection(team.id)}
                              className="mt-1 h-4 w-4 rounded-none border-2 border-black accent-black cursor-pointer"
                            />

                            {team.logoUrl ? (
                              <img
                                src={team.logoUrl}
                                alt={team.name}
                                className="w-9 h-9 border-2 border-black object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 border-2 border-black bg-[#E8D5FF] flex items-center justify-center font-heading text-xs font-black shrink-0">
                                {team.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}

                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-heading text-sm font-black text-black">
                                  {team.name}
                                </h4>
                                {team.groupName ? (
                                  <span className="border border-black bg-[#E8D5FF] px-1.5 py-0.2 font-heading text-[10px] font-bold uppercase shadow-[1px_1px_0px_0px_#000]">
                                    🛡️ {team.groupName}
                                  </span>
                                ) : isAutoDetected ? (
                                  <span
                                    title="Afiliasi otomatis untuk pemisahan bagan"
                                    className="border border-black bg-[#FFF3B0] px-1.5 py-0.2 font-heading text-[10px] font-bold uppercase shadow-[1px_1px_0px_0px_#000]"
                                  >
                                    ⚡ {autoAff}
                                  </span>
                                ) : null}
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-xs text-gray-600">
                                {hasPic ? (
                                  <span className="inline-flex items-center gap-1 border border-black bg-[#D4F5C4] px-1.5 py-0.2 font-bold text-black text-[11px]">
                                    <Phone size={11} /> PIC: {team.picName} (+{team.picWhatsapp})
                                  </span>
                                ) : (
                                  <span className="border border-black bg-[#FFD6E0] px-1.5 py-0.2 font-bold text-black text-[11px]">
                                    ⚠️ Belum ada kontak PIC
                                  </span>
                                )}
                                {team.region && <span>Asal: {team.region}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 shrink-0">
                            {hasPic ? (
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => handleQuickRegisterSingle(team)}
                                className="border-2 border-black bg-black px-3 py-1.5 font-body text-xs font-bold uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-900 disabled:opacity-50"
                              >
                                + Daftarkan Langsung
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectTeamForForm(team.id)
                                  setActiveTab('form')
                                }}
                                className="border-2 border-black bg-[#FFF3B0] px-3 py-1.5 font-body text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px]"
                              >
                                Lengkapi & Daftarkan →
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: DETAIL REGISTRATION FORM */}
            {activeTab === 'form' && (
              <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4" noValidate>
                <input type="hidden" {...register('tournamentId')} />

                {/* Pilih Tim Dropdown */}
                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Pilih Tim dari Master List *
                  </label>
                  <select
                    className="w-full border-2 border-black bg-white px-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                    value={currentSelectedTeamId}
                    onChange={(e) => handleSelectTeamForForm(e.target.value)}
                  >
                    <option value="">-- Pilih Tim yang Tersedia --</option>
                    {availableTeams.map((t) => {
                      const autoAff = detectTeamAffiliation(t.name, t.groupName)
                      const tag = t.groupName
                        ? ` [Grup: ${t.groupName}]`
                        : autoAff.toLowerCase() !== t.name.trim().toLowerCase()
                        ? ` [Grup: ${autoAff}]`
                        : ''
                      return (
                        <option key={t.id} value={t.id}>
                          {t.name}{tag}
                        </option>
                      )
                    })}
                  </select>
                  {errors.teamId && (
                    <p className="mt-1 text-xs font-bold text-red-600">{errors.teamId.message}</p>
                  )}
                </div>

                {/* Info Auto-fill Banner */}
                {currentTeam && (
                  <div className="border-2 border-black bg-[#D4F5C4]/60 p-3 shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
                    <Sparkles size={16} className="text-black shrink-0" />
                    <p className="font-body text-xs font-medium text-black">
                      {currentTeam.picName && currentTeam.picWhatsapp
                        ? `✓ Data PIC (${currentTeam.picName}) & WhatsApp otomatis terisi dari profil master tim!`
                        : 'ℹ️ Tim ini belum memiliki data PIC lengkap di master list. Anda dapat mengisinya di bawah.'}
                    </p>
                  </div>
                )}

                {/* PIC Name */}
                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Nama PIC / Penanggung Jawab Turnamen *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Contoh: Budi Pratama (Official)"
                      className="w-full border-2 border-black bg-white pl-9 pr-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                      {...register('picName')}
                    />
                    <User size={16} className="absolute left-3 top-3.5 text-gray-500" />
                  </div>
                  {errors.picName && (
                    <p className="mt-1 text-xs font-bold text-red-600">{errors.picName.message}</p>
                  )}
                </div>

                {/* WhatsApp */}
                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Nomor WhatsApp PIC Turnamen *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="Contoh: 081234567890 atau 6281234567890"
                      className="w-full border-2 border-black bg-white pl-9 pr-3 py-2.5 font-body text-base font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                      {...register('picWhatsapp')}
                    />
                    <Phone size={16} className="absolute left-3 top-3.5 text-gray-500" />
                  </div>
                  <p className="mt-1 text-[11px] text-gray-500 font-medium">
                    Format otomatis dinormalisasi ke 628xxx untuk integrasi chat panitia.
                  </p>
                  {errors.picWhatsapp && (
                    <p className="mt-1 text-xs font-bold text-red-600">{errors.picWhatsapp.message}</p>
                  )}
                </div>


                {/* Admin Notes */}
                <div>
                  <label className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-black">
                    Catatan Panitia (Internal)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Catatan khusus panitia..."
                    className="w-full border-2 border-black bg-white px-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                    {...register('adminNotes')}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-4 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="border-2 border-black bg-white px-4 py-2 font-body text-xs font-bold uppercase text-black hover:bg-gray-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="border-2 border-black bg-black px-5 py-2 font-body text-xs font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-900 disabled:opacity-50"
                  >
                    {isSubmitting ? 'MENDAFTARKAN...' : 'DAFTARKAN TIM →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      </>
  )
}
