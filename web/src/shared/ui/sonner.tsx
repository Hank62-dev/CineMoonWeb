'use client'

import { Toaster as Sonner, type ToasterProps } from 'sonner'

export function Toaster(props: ToasterProps) {
  return (
    <Sonner theme="light" toastOptions={{ classNames: { toast: 'px-6! text-base!' } }} position="top-center" {...props}
      style={{ '--normal-bg': 'var(--popover)', '--normal-text': 'var(--popover-foreground)', '--normal-border': 'var(--border)', '--border-radius': '2rem', fontFamily: 'inherit' } as React.CSSProperties} />
  )
}
