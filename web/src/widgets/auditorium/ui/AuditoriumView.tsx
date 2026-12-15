'use client'

import { cn } from 'cn'
import { useReducedMotion } from 'motion/react'
import dynamic from 'next/dynamic'
import { useCallback, useRef, useState } from 'react'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Button } from '@/shared/ui/button'
import { IconPause, IconPlay, IconQuiet, IconSound } from '@/shared/ui/icons'
import { Skeleton } from '@/shared/ui/skeleton'
import type { AuditoriumProps } from './AuditoriumScene'
import { TrailerFilm } from './TrailerFilm'

const AuditoriumScene = dynamic(() => import('./AuditoriumScene'), { ssr: false, loading: () => <Skeleton className="absolute inset-0 rounded-none" /> })
type Props = Omit<AuditoriumProps, 'onPlace' | 'filmRunning'> & { trailerYoutubeId: string; children?: React.ReactNode; className?: string }

/** The 3D room with the film's trailer on its screen. Shows nothing without WebGL, because the seat plan does the same job. */
export function AuditoriumView(props: Props) {
  return useWebGL() ? <Room {...props} /> : null
}

function Room({ children, className, trailerYoutubeId, ...props }: Props) {
  const still = useReducedMotion() ?? false
  const film = useRef<HTMLDivElement>(null)
  const place = useCallback((transform: string) => { if (film.current) film.current.style.transform = transform }, [])
  const [wanted, setWanted] = useState(!still)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  return (
    <div className={cn('relative isolate overflow-hidden bg-[#0b0320]', className)}>
      {(wanted || started) && <TrailerFilm ref={film} youtubeId={trailerYoutubeId} running={wanted} muted={muted} onStart={() => setStarted(true)} />}
      <AuditoriumScene {...props} onPlace={place} filmRunning={started} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-center gap-3 p-5 *:pointer-events-auto">
        {children}
        <Button size="icon" variant="secondary" aria-label={wanted ? 'Dừng trailer' : 'Chiếu trailer'} onClick={() => setWanted(!wanted)}>{wanted ? <IconPause /> : <IconPlay />}</Button>
        <Button size="icon" variant="secondary" aria-label={muted ? 'Bật tiếng trailer' : 'Tắt tiếng trailer'} onClick={() => setMuted(!muted)}>{muted ? <IconQuiet /> : <IconSound />}</Button>
      </div>
    </div>
  )
}
