'use client'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { AuthForms } from './AuthForms'

export function AuthDialog({ reason, open, onOpenChange, onDone }: { reason: string; open: boolean; onOpenChange: (open: boolean) => void; onDone: () => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">Tài khoản CineMoon</DialogTitle>
          <DialogDescription>{reason}</DialogDescription>
        </DialogHeader>
        <AuthForms onDone={onDone} />
      </DialogContent>
    </Dialog>
  )
}
