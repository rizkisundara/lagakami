// src/components/ui/Modal.tsx
'use client'

import { useEffect, useState, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  closeOnBackdropClick?: boolean
  closeOnEsc?: boolean
}

/**
 * Universal Neo-Brutalist Modal Overlay & Portal
 * 
 * 1. Menggunakan React Portal (`createPortal(..., document.body)`) untuk melepaskan modal
 *    dari semua CSS transform parent (`hover:translate...`, `nb-hover-shift`), sehingga 100%
 *    mengatasi bug kursor & layar kedap-kedip / flicker ("kecap kicep").
 * 2. Mengunci scroll background secara stabil dengan kompensasi scrollbar width (Windows 15-17px)
 *    agar layout tidak bergeser (zero layout shift).
 * 3. Mendukung penutupan via tombol ESC dan klik pada backdrop overlay luar.
 * 4. Memastikan cursor backdrop selalu default (`cursor-default`) dan tidak tembus seleksi teks.
 */
export function Modal({
  isOpen,
  onClose,
  children,
  className = '',
  closeOnBackdropClick = true,
  closeOnEsc = true,
}: ModalProps) {
  const [mounted, setMounted] = useState(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body scroll secara stabil & tangani tombol ESC
  useEffect(() => {
    if (!isOpen) return

    const originalOverflow = document.body.style.overflow
    const originalPaddingRight = document.body.style.paddingRight

    // Kompensasi lebar scrollbar di desktop Windows (15-17px) agar konten di belakang tidak lompat
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }
    document.body.style.overflow = 'hidden'

    function handleKeyDown(e: KeyboardEvent) {
      if (closeOnEsc && e.key === 'Escape') {
        onCloseRef.current()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      document.body.style.paddingRight = originalPaddingRight
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, closeOnEsc])

  if (!mounted || !isOpen || typeof document === 'undefined') {
    return null
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4 overflow-y-auto cursor-default select-none animate-in fade-in duration-150 ${className}`}
      onClick={(e) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
          onCloseRef.current()
        }
      }}
    >
      {children}
    </div>,
    document.body
  )
}

/**
 * Raw Portal Component untuk render elemen langsung ke document.body
 */
export function Portal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || typeof document === 'undefined') {
    return null
  }

  return createPortal(children, document.body)
}
