'use client'

import { Button } from '@/shared/ui/button'
import { IconPlay, IconTicket } from '@/shared/ui/icons'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'

export function WatchTrailer({ title, youtubeId }: { title: string; youtubeId: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild size="lg"><a href="#suat-chieu"><IconTicket />Đặt vé</a></Button>
      <Dialog>
        <DialogTrigger asChild><Button size="lg" variant="outline"><IconPlay />Xem trailer</Button></DialogTrigger>
        <DialogContent className="w-screen! max-w-none! gap-0 overflow-hidden rounded-none border-0 bg-black p-0 sm:max-w-none!">
          <DialogTitle className="px-5 py-5 pr-14 font-display text-2xl">{title}</DialogTitle>
          <DialogDescription className="sr-only">Trailer phim trên YouTube</DialogDescription>
          <iframe title={`Trailer ${title}`} className="aspect-video max-h-[calc(100svh-4rem)] w-full" src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
        </DialogContent>
      </Dialog>
    </div>
  )
}
