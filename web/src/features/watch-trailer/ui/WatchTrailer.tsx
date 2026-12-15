'use client'

import { Play } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'

export function WatchTrailer({ title, youtubeId }: { title: string; youtubeId: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild size="lg"><a href="#suat-chieu">Đặt vé</a></Button>
      <Dialog>
        <DialogTrigger asChild><Button size="lg" variant="outline"><Play />Xem trailer</Button></DialogTrigger>
        <DialogContent className="overflow-hidden p-0 sm:max-w-5xl">
          <DialogTitle className="px-5 pt-5 pr-12">{title}</DialogTitle>
          <DialogDescription className="sr-only">Trailer phim trên YouTube</DialogDescription>
          <iframe title={`Trailer ${title}`} className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
        </DialogContent>
      </Dialog>
    </div>
  )
}
