'use client'

import dynamic from 'next/dynamic'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Skeleton } from '@/shared/ui/skeleton'
import type { AuditoriumProps } from './AuditoriumScene'

const AuditoriumScene = dynamic(() => import('./AuditoriumScene'), { ssr: false, loading: () => <Skeleton className="size-full rounded-none" /> })

/** The 3D room. Shows nothing without WebGL, because the seat plan does the same job. */
export function AuditoriumView({ children, ...props }: AuditoriumProps & { children?: React.ReactNode }) {
  if (!useWebGL()) return null
  return (
    <div className="relative h-[19rem] overflow-hidden rounded-xl bg-[#0f0722] sm:h-[27rem]">
      <AuditoriumScene {...props} />
      <div className="absolute inset-x-0 bottom-0 flex justify-center p-4">{children}</div>
    </div>
  )
}
