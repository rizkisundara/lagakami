// src/features/audit-logs/AuditLogDetailModal.tsx
'use client'

import { useState } from 'react'
import {
  X,
  Copy,
  Check,
  Calendar,
  User as UserIcon,
  Shield,
  Layers,
  Globe,
  FileCode,
} from 'lucide-react'
import type { AuditAction, UserRole } from '@prisma/client'
import { getActionCategory, formatActionLabel } from '@/services/audit.service'
import { Modal } from '@/components/ui/Modal'

export interface AuditLogItem {
  id: string
  userId: string | null
  action: AuditAction
  entityType: string
  entityId: string
  oldValues: unknown
  newValues: unknown
  ipAddress: string | null
  userAgent: string | null
  notes: string | null
  createdAt: string | Date
  user?: {
    id: string
    fullName: string
    email: string
    role: UserRole
    avatarUrl: string | null
  } | null
}

interface AuditLogDetailModalProps {
  log: AuditLogItem | null
  onClose: () => void
}

export function AuditLogDetailModal({ log, onClose }: AuditLogDetailModalProps) {
  const [copiedTab, setCopiedTab] = useState<'new' | 'old' | null>(null)
  const [activeTab, setActiveTab] = useState<'new' | 'old'>('new')

  if (!log) return null

  const category = getActionCategory(log.action)
  const createdDate = new Date(log.createdAt)
  const formattedFullDate = createdDate.toLocaleString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }) + ' WIB'

  function copyJson(type: 'new' | 'old', data: unknown) {
    if (!data) return
    navigator.clipboard.writeText(JSON.stringify(data, null, 2))
    setCopiedTab(type)
    setTimeout(() => setCopiedTab(null), 2000)
  }

  const hasOldValues = log.oldValues !== null && log.oldValues !== undefined
  const hasNewValues = log.newValues !== null && log.newValues !== undefined

  return (
    <Modal isOpen={!!log} onClose={onClose}>
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000] overflow-hidden cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b-4 border-black bg-[#FEF08A] px-5 py-4">
          <div className="flex items-center gap-3">
            <span
              className={`px-2 py-0.5 font-heading text-xs font-black uppercase border-2 ${category.color} shadow-[2px_2px_0px_0px_#000]`}
            >
              {category.label}
            </span>
            <div>
              <h3 className="font-heading text-lg font-black text-black">
                DETAIL AUDIT TRAIL
              </h3>
              <p className="font-body text-xs text-gray-700 font-medium">
                {formatActionLabel(log.action)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-base border-2 border-black bg-white p-1 text-black hover:bg-[#FFD6E0] shadow-[2px_2px_0px_0px_#000] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
            aria-label="Tutup"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* MODAL BODY (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#FAFAFA]">
          {/* 1. INFORMASI AKTOR & WAKTU */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Box Aktor */}
            <div className="border-2 border-black bg-white p-3.5 shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 mb-1">
                <UserIcon size={14} className="text-black" />
                <span>AKTOR / PENGGUNA</span>
              </div>
              <div className="font-heading text-sm font-black text-black flex items-center gap-2">
                <span>{log.user?.fullName || 'Sistem / Anonim'}</span>
                {log.user?.role && (
                  <span className="px-1.5 py-0.2 font-heading text-[10px] font-bold border border-black bg-[#E8D5FF]">
                    {log.user.role}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-600 font-mono mt-0.5">
                {log.user?.email || 'N/A'}
              </p>
            </div>

            {/* Box Waktu */}
            <div className="border-2 border-black bg-white p-3.5 shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 mb-1">
                <Calendar size={14} className="text-black" />
                <span>WAKTU EKSEKUSI</span>
              </div>
              <div className="font-heading text-xs font-bold text-black">
                {formattedFullDate}
              </div>
              <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                ID Log: <span className="font-mono">{log.id.slice(0, 13)}...</span>
              </p>
            </div>
          </div>

          {/* 2. ENTITAS & CATATAN */}
          <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500 font-bold flex items-center gap-1">
                  <Layers size={13} /> Entitas Target:
                </span>
                <span className="font-heading font-black text-black text-sm">
                  {log.entityType}
                </span>
              </div>
              <div>
                <span className="text-gray-500 font-bold flex items-center gap-1">
                  <Shield size={13} /> ID Entitas Target:
                </span>
                <span className="font-mono text-xs text-black break-all select-all font-bold">
                  {log.entityId}
                </span>
              </div>
            </div>

            {log.notes && (
              <div className="pt-2 border-t border-gray-200">
                <span className="text-xs font-bold text-gray-500 block mb-1">
                  Catatan / Keterangan:
                </span>
                <div className="p-2.5 bg-yellow-50 border border-black text-xs font-body text-black leading-relaxed">
                  {log.notes}
                </div>
              </div>
            )}

            {(log.ipAddress || log.userAgent) && (
              <div className="pt-2 border-t border-gray-200 text-[11px] text-gray-600 flex flex-wrap gap-x-4 gap-y-1">
                {log.ipAddress && (
                  <span className="flex items-center gap-1">
                    <Globe size={12} /> IP: <code className="font-mono">{log.ipAddress}</code>
                  </span>
                )}
                {log.userAgent && (
                  <span className="truncate max-w-xs" title={log.userAgent}>
                    Agent: {log.userAgent}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 3. PERUBAHAN DATA (PAYLOAD JSON) */}
          <div className="border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000]">
            <div className="border-b-2 border-black bg-gray-100 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode size={15} className="text-black" />
                <span className="font-heading text-xs font-black text-black">
                  PAYLOAD PERUBAHAN DATA
                </span>
              </div>

              {/* Tab Selector */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('new')}
                  className={`px-2.5 py-1 text-[11px] font-heading font-bold border ${
                    activeTab === 'new'
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-black border-black hover:bg-gray-200'
                  }`}
                >
                  Data Baru (New)
                </button>
                {hasOldValues && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('old')}
                    className={`px-2.5 py-1 text-[11px] font-heading font-bold border ${
                      activeTab === 'old'
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black border-black hover:bg-gray-200'
                    }`}
                  >
                    Data Lama (Old)
                  </button>
                )}
              </div>
            </div>

            {/* Content Tab */}
            <div className="p-3">
              {activeTab === 'new' ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-gray-500">
                      Nilai Setelah Operasi (`newValues`)
                    </span>
                    {hasNewValues && (
                      <button
                        type="button"
                        onClick={() => copyJson('new', log.newValues)}
                        className="flex items-center gap-1 px-2 py-0.5 border border-black bg-white text-[10px] font-bold text-black hover:bg-yellow-100 shadow-[1px_1px_0px_0px_#000]"
                      >
                        {copiedTab === 'new' ? (
                          <>
                            <Check size={12} className="text-green-600" /> Tersalin!
                          </>
                        ) : (
                          <>
                            <Copy size={12} /> Salin JSON
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  {hasNewValues ? (
                    <pre className="p-3 bg-gray-900 text-green-400 font-mono text-xs overflow-x-auto border border-black rounded-none max-h-60 leading-relaxed">
                      {JSON.stringify(log.newValues, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-xs text-gray-500 py-3 text-center italic">
                      Tidak ada rekaman data baru untuk aksi ini.
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-gray-500">
                      Nilai Sebelum Operasi (`oldValues`)
                    </span>
                    {hasOldValues && (
                      <button
                        type="button"
                        onClick={() => copyJson('old', log.oldValues)}
                        className="flex items-center gap-1 px-2 py-0.5 border border-black bg-white text-[10px] font-bold text-black hover:bg-yellow-100 shadow-[1px_1px_0px_0px_#000]"
                      >
                        {copiedTab === 'old' ? (
                          <>
                            <Check size={12} className="text-green-600" /> Tersalin!
                          </>
                        ) : (
                          <>
                            <Copy size={12} /> Salin JSON
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  {hasOldValues ? (
                    <pre className="p-3 bg-gray-900 text-yellow-300 font-mono text-xs overflow-x-auto border border-black rounded-none max-h-60 leading-relaxed">
                      {JSON.stringify(log.oldValues, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-xs text-gray-500 py-3 text-center italic">
                      Tidak ada rekaman data lama untuk aksi ini.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="border-t-3 border-black bg-white px-5 py-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 border-2 border-black bg-white font-heading text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 active:translate-x-[1px] active:translate-y-[1px]"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  )
}
