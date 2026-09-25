// src/features/audit-logs/actions.ts
'use server'

import { getCurrentDbUser } from '@/services/user.service'
import { getAuditLogs, type GetAuditLogsParams } from '@/services/audit.service'

export async function fetchFilteredAuditLogs(params: GetAuditLogsParams) {
  const current = await getCurrentDbUser()

  if (!current?.authUser || current.dbUser?.role !== 'SUPER_ADMIN') {
    return {
      success: false,
      error: 'Akses ditolak: Hanya Super Admin yang berhak mengakses Audit Trail.',
    }
  }

  try {
    const data = await getAuditLogs(params)
    return {
      success: true,
      data,
    }
  } catch (err: unknown) {
    console.error('Error fetching filtered audit logs:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal mengambil data log aktivitas.',
    }
  }
}
