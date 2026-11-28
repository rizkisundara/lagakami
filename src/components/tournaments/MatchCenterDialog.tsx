'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function MatchCenterDialog({ title, onClose, children, print = false }: {
  title: string
  onClose: () => void
  children: ReactNode
  print?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element?.showModal()
    return () => {
      element?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])

  return (
    <dialog className="mc-dialog" ref={dialog} aria-label={title}
      data-print={print || undefined}
      onCancel={event => { event.preventDefault(); onClose() }}
      onKeyDown={event => {
        if (event.key !== 'Tab' || !dialog.current) return
        const focusable = Array.from(dialog.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        )).filter(element => element.getClientRects().length)
        const first = focusable[0]
        const last = focusable.at(-1)
        if (!first || !last) { event.preventDefault(); dialog.current.focus(); return }
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="mc-dialog-inner">
        <header><h2>{title}</h2><button type="button" aria-label="Tutup dialog" onClick={onClose}><X size={20} aria-hidden /></button></header>
        {children}
      </div>
    </dialog>
  )
}
