// src/features/users/UserList.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { UserRole } from '@prisma/client'
import {
  Search,
  UserPlus,
  Edit2,
  Trash2,
  Shield,
  UserCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Trophy,
} from 'lucide-react'
import { CreateUserModal } from './CreateUserModal'
import { EditUserModal, type UserToEdit } from './EditUserModal'
import { handleToggleUserStatus, handleDeleteUser } from './actions'

export interface UserItem {
  id: string
  supabaseAuthId: string
  email: string
  fullName: string
  role: UserRole
  isActive: boolean
  createdAt: string | Date
  _count?: {
    tournaments: number
  }
}

interface UserListProps {
  initialUsers: UserItem[]
  currentUserId: string
}

export function UserList({ initialUsers, currentUserId }: UserListProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  // State Filter & Search
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserToEdit | null>(null)
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null)
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Filter logic
  const filteredUsers = initialUsers.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && u.isActive) ||
      (statusFilter === 'INACTIVE' && !u.isActive)

    return matchesSearch && matchesRole && matchesStatus
  })

  function refreshData() {
    startTransition(() => {
      router.refresh()
    })
  }

  async function handleToggleStatus(userId: string) {
    setActionMessage(null)
    const res = await handleToggleUserStatus(userId)
    if (res.success) {
      setActionMessage({ type: 'success', text: res.message || 'Status berhasil diperbarui.' })
      refreshData()
    } else {
      setActionMessage({ type: 'error', text: res.error || 'Gagal mengubah status.' })
    }
  }

  async function confirmDelete() {
    if (!deletingUser) return
    setActionMessage(null)
    const res = await handleDeleteUser(deletingUser.id)
    if (res.success) {
      setActionMessage({ type: 'success', text: res.message || 'Pengguna berhasil dihapus.' })
      setDeletingUser(null)
      refreshData()
    } else {
      setActionMessage({ type: 'error', text: res.error || 'Gagal menghapus pengguna.' })
    }
  }

  // Role Badge Styling
  function renderRoleBadge(role: UserRole) {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 border-2 border-black bg-[#E8D5FF] px-2.5 py-1 font-heading text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            <Shield className="h-3 w-3" /> SUPER ADMIN
          </span>
        )
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 border-2 border-black bg-[#B8E1FF] px-2.5 py-1 font-heading text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            <UserCheck className="h-3 w-3" /> ADMIN
          </span>
        )
      case 'OPERATOR':
        return (
          <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FFF3B0] px-2.5 py-1 font-heading text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            OPERATOR
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Alert Notification */}
      {actionMessage && (
        <div
          className={`border-2 border-black p-3 font-body text-sm font-bold shadow-[3px_3px_0px_0px_#000] flex items-center justify-between ${
            actionMessage.type === 'success' ? 'bg-[#C1F0DC] text-black' : 'bg-[#FFD6E0] text-black'
          }`}
        >
          <span>{actionMessage.text}</span>
          <button
            onClick={() => setActionMessage(null)}
            className="text-xs font-heading underline ml-4 uppercase"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Action Bar: Search, Filter, Add User */}
      <div className="border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000] space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-4">
        {/* Search & Filters */}
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border-2 border-black bg-white pl-9 pr-3 py-2 font-body text-sm font-medium shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:shadow-[3px_3px_0px_0px_#000]"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border-2 border-black bg-white px-3 py-2 font-body text-sm font-bold shadow-[2px_2px_0px_0px_#000] focus:outline-none cursor-pointer"
          >
            <option value="ALL">Semua Role</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="ADMIN">Admin</option>
            <option value="OPERATOR">Operator</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border-2 border-black bg-white px-3 py-2 font-body text-sm font-bold shadow-[2px_2px_0px_0px_#000] focus:outline-none cursor-pointer"
          >
            <option value="ALL">Semua Status</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Non-Aktif</option>
          </select>
        </div>

        {/* Add User Button */}
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 border-2 border-black bg-[#C1F0DC] px-4 py-2 font-heading text-xs sm:text-sm text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#a5e9cb] active:translate-x-0.5 active:translate-y-0.5"
        >
          <UserPlus className="h-4 w-4" />
          <span>TAMBAH PENGGUNA</span>
        </button>
      </div>

      {/* DESKTOP TABLE VIEW (Hidden on Mobile) */}
      <div className="hidden md:block border-3 border-black bg-white shadow-[6px_6px_0px_0px_#000] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-black bg-[#FFF3B0]">
              <th className="p-3.5 font-heading text-xs uppercase tracking-wider text-black">
                PENGGUNA
              </th>
              <th className="p-3.5 font-heading text-xs uppercase tracking-wider text-black">
                ROLE
              </th>
              <th className="p-3.5 font-heading text-xs uppercase tracking-wider text-black">
                STATUS
              </th>
              <th className="p-3.5 font-heading text-xs uppercase tracking-wider text-black">
                TURNAMEN DIBUAT
              </th>
              <th className="p-3.5 font-heading text-xs uppercase tracking-wider text-black">
                TERDAFTAR
              </th>
              <th className="p-3.5 font-heading text-xs uppercase tracking-wider text-black text-right">
                AKSI
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-black">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center font-body text-sm font-medium text-gray-500">
                  Tidak ada data pengguna yang cocok dengan kriteria pencarian.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const isCurrentUser = user.id === currentUserId
                return (
                  <tr
                    key={user.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      !user.isActive ? 'bg-gray-100/70 opacity-75' : ''
                    }`}
                  >
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center border-2 border-black bg-[#FFDFBA] font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000]">
                          {user.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-heading text-sm font-bold text-black">
                              {user.fullName}
                            </span>
                            {isCurrentUser && (
                              <span className="border border-black bg-[#FFF3B0] px-1.5 py-0.2 font-body text-[10px] font-extrabold uppercase">
                                Anda
                              </span>
                            )}
                          </div>
                          <span className="font-body text-xs text-gray-600">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">{renderRoleBadge(user.role)}</td>
                    <td className="p-3.5">
                      {user.isActive ? (
                        <span className="inline-flex items-center gap-1 font-body text-xs font-bold text-green-700">
                          <CheckCircle2 className="h-4 w-4 text-green-600" /> Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-body text-xs font-bold text-red-600">
                          <XCircle className="h-4 w-4 text-red-500" /> Non-Aktif
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="inline-flex items-center gap-1 font-body text-xs font-bold text-black border border-black bg-white px-2 py-0.5 shadow-[1px_1px_0px_0px_#000]">
                        <Trophy className="h-3 w-3 text-amber-500" />
                        {user._count?.tournaments ?? 0}
                      </div>
                    </td>
                    <td className="p-3.5 font-body text-xs text-gray-700">
                      {new Date(user.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => setEditingUser(user)}
                          title="Edit Pengguna"
                          className="border-2 border-black bg-white p-1.5 hover:bg-[#B8E1FF] shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5"
                        >
                          <Edit2 className="h-4 w-4 text-black" />
                        </button>

                        {/* Toggle Status Button (Disabled for self) */}
                        {!isCurrentUser && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(user.id)}
                            title={user.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                            className={`border-2 border-black p-1.5 shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 ${
                              user.isActive
                                ? 'bg-white hover:bg-[#FFD6E0]'
                                : 'bg-[#C1F0DC] hover:bg-[#a8ebcd]'
                            }`}
                          >
                            {user.isActive ? (
                              <XCircle className="h-4 w-4 text-red-600" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 text-green-700" />
                            )}
                          </button>
                        )}

                        {/* Delete Button (Disabled for self) */}
                        {!isCurrentUser && (
                          <button
                            type="button"
                            onClick={() => setDeletingUser(user)}
                            title="Hapus Pengguna"
                            className="border-2 border-black bg-white p-1.5 hover:bg-[#FFD6E0] shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARD VIEW (Visible only on Mobile) */}
      <div className="block md:hidden space-y-3">
        {filteredUsers.length === 0 ? (
          <div className="border-3 border-black bg-white p-6 text-center font-body text-sm font-medium shadow-[4px_4px_0px_0px_#000] text-gray-500">
            Tidak ada data pengguna yang cocok.
          </div>
        ) : (
          filteredUsers.map((user) => {
            const isCurrentUser = user.id === currentUserId
            return (
              <div
                key={user.id}
                className={`border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000] space-y-3 ${
                  !user.isActive ? 'bg-gray-100/80 opacity-80' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-black">
                        {user.fullName}
                      </h3>
                      {isCurrentUser && (
                        <span className="border border-black bg-[#FFF3B0] px-1.5 py-0.2 font-body text-[10px] font-extrabold uppercase">
                          Anda
                        </span>
                      )}
                    </div>
                    <p className="font-body text-xs text-gray-600 break-all">{user.email}</p>
                  </div>
                  {renderRoleBadge(user.role)}
                </div>

                <div className="flex items-center justify-between border-t border-b border-black/20 py-2 text-xs font-bold">
                  <span className="text-gray-600">Status Akun:</span>
                  {user.isActive ? (
                    <span className="text-green-700 flex items-center gap-1 font-heading">
                      <CheckCircle2 className="h-3.5 w-3.5" /> AKTIF
                    </span>
                  ) : (
                    <span className="text-red-600 flex items-center gap-1 font-heading">
                      <XCircle className="h-3.5 w-3.5" /> NON-AKTIF
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-700">
                  <span className="font-medium">Turnamen Dikelola:</span>
                  <span className="border border-black px-2 py-0.5 bg-white font-bold shadow-[1px_1px_0px_0px_#000]">
                    {user._count?.tournaments ?? 0} Turnamen
                  </span>
                </div>

                {/* Mobile Action Buttons (Touch Target >= 44px) */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser(user)}
                    className="min-h-[44px] flex items-center justify-center gap-1 border-2 border-black bg-[#B8E1FF] font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> EDIT
                  </button>

                  {!isCurrentUser ? (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(user.id)}
                      className={`min-h-[44px] flex items-center justify-center gap-1 border-2 border-black font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 ${
                        user.isActive ? 'bg-[#FFD6E0]' : 'bg-[#C1F0DC]'
                      }`}
                    >
                      {user.isActive ? 'NONAKTIF' : 'AKTIFKAN'}
                    </button>
                  ) : (
                    <div className="min-h-[44px] flex items-center justify-center border-2 border-gray-300 text-gray-400 font-heading text-xs">
                      AKUN ANDA
                    </div>
                  )}

                  {!isCurrentUser ? (
                    <button
                      type="button"
                      onClick={() => setDeletingUser(user)}
                      className="min-h-[44px] flex items-center justify-center gap-1 border-2 border-black bg-white hover:bg-[#FFD6E0] text-red-600 font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> HAPUS
                    </button>
                  ) : (
                    <div className="min-h-[44px] flex items-center justify-center border-2 border-gray-300 text-gray-400 font-heading text-xs">
                      TERKUNCI
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* MODAL TAMBAH USER */}
      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          setActionMessage({
            type: 'success',
            text: 'Pengguna baru berhasil ditambahkan ke sistem!',
          })
          refreshData()
        }}
      />

      {/* MODAL EDIT USER */}
      <EditUserModal
        user={editingUser}
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        onSuccess={() => {
          setActionMessage({
            type: 'success',
            text: 'Data pengguna berhasil diperbarui!',
          })
          refreshData()
        }}
      />

      {/* MODAL KONFIRMASI HAPUS */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md border-3 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000]">
            <div className="flex items-center gap-3 mb-4">
              <div className="border-2 border-black bg-[#FFD6E0] p-2 shadow-[2px_2px_0px_0px_#000]">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="font-heading text-lg text-black">
                KONFIRMASI HAPUS
              </h3>
            </div>
            <p className="font-body text-sm font-medium text-gray-800 mb-2">
              Apakah Anda yakin ingin menghapus akun pengguna{' '}
              <strong className="text-black">{deletingUser.fullName}</strong> ({deletingUser.email})?
            </p>
            {deletingUser._count && deletingUser._count.tournaments > 0 && (
              <p className="border-2 border-black bg-[#FFF3B0] p-2 text-xs font-bold text-black mb-4">
                ⚠️ Pengguna ini memiliki {deletingUser._count.tournaments} turnamen terkait. Akun akan dinonaktifkan (soft delete) agar riwayat data turnamen tetap aman.
              </p>
            )}
            <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="border-2 border-black bg-white px-4 py-2 font-body text-xs sm:text-sm font-bold shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100"
              >
                BATAL
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="border-2 border-black bg-[#FFD6E0] px-5 py-2 font-heading text-xs sm:text-sm text-red-700 shadow-[3px_3px_0px_0px_#000] hover:bg-red-200"
              >
                YA, HAPUS AKUN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
