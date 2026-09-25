// src/features/dashboard/RecentActivitiesWidget.tsx
import { History, ShieldCheck } from 'lucide-react'
import { AuditAction } from '@prisma/client'
import { formatRelativeTime } from '@/lib/utils'

interface RecentActivitiesWidgetProps {
  activities: Array<{
    id: string
    action: AuditAction
    notes: string | null
    createdAt: Date
    userName: string
    entityType: string
  }>
}

export function RecentActivitiesWidget({ activities }: RecentActivitiesWidgetProps) {
  const getActionBadge = (action: AuditAction) => {
    switch (action) {
      case 'SCORE_SUBMITTED':
      case 'SCORE_UPDATED':
      case 'SCORE_CONFIRMED':
        return { label: 'SKOR', color: 'bg-[#E8D5FF] text-black border-black' }
      case 'PAYMENT_VERIFIED':
      case 'PAYMENT_UPDATED':
      case 'PAYMENT_REJECTED':
        return { label: 'KAS', color: 'bg-[#D4F5C4] text-black border-black' }
      case 'DRAW_EXECUTED':
      case 'DRAW_LOCKED':
      case 'DRAW_UNLOCKED':
      case 'BRACKET_PUBLISHED':
        return { label: 'BAGAN', color: 'bg-[#FEF08A] text-black border-black' }
      case 'CREATE':
        return { label: 'BUAT', color: 'bg-[#C8E6FF] text-black border-black' }
      case 'UPDATE':
        return { label: 'EDIT', color: 'bg-gray-100 text-black border-black' }
      case 'DELETE':
        return { label: 'HAPUS', color: 'bg-[#FFD6E0] text-black border-black' }
      default:
        return { label: 'LOG', color: 'bg-white text-black border-black' }
    }
  }

  return (
    <div className="border-3 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000]">
      <div className="pb-3 mb-4 border-b-2 border-black flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 border-2 border-black bg-[#C8E6FF] flex items-center justify-center shrink-0">
            <History size={15} strokeWidth={2.5} className="text-black" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-black text-black">
              AKTIVITAS SISTEM
            </h2>
            <p className="font-body text-xs text-gray-600">
              Audit trail transaksi dan riwayat operasional
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
          <ShieldCheck size={13} className="text-green-600" />
          <span>Tervalidasi</span>
        </span>
      </div>

      {activities.length === 0 ? (
        <p className="text-xs text-gray-500 text-center py-6 font-medium">
          Belum ada riwayat aktivitas tercatat di sistem.
        </p>
      ) : (
        <div className="space-y-3">
          {activities.map((act) => {
            const badge = getActionBadge(act.action)
            return (
              <div
                key={act.id}
                className="p-3 border-2 border-black bg-[#F9FAFB] shadow-[1px_1px_0px_0px_#000] text-xs"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 font-heading text-[10px] font-black uppercase border ${badge.color}`}
                    >
                      {badge.label}
                    </span>
                    <span className="font-heading font-black text-black truncate max-w-[130px]">
                      {act.userName}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-gray-500 shrink-0">
                    {formatRelativeTime(act.createdAt)}
                  </span>
                </div>

                <p className="font-body text-gray-700 line-clamp-2 leading-relaxed">
                  {act.notes || `${act.action} pada ${act.entityType}`}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
