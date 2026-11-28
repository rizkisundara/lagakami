'use client'

import { useEffect } from 'react'

export function RallyMotion() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('rally-revealed')
        observer.unobserve(target)
      }
    }, { threshold: 0.15 })
    document.querySelectorAll('.rally-home .rally-section').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return null
}
