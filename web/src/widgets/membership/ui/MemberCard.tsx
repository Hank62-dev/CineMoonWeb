'use client'

import { cn } from 'cn'
import { useState } from 'react'
import { useTilt } from '@/shared/lib/use-tilt'
import { litPath } from '@/shared/lib/moon'
import { tiers } from '../model/offers'

const LOOKS = [
  { ground: 'bg-[#35178f] text-ice', moon: 'fill-ice', dark: 'fill-[#25106b]', phase: 0.17 },
  { ground: 'bg-moon text-[#1c0942]', moon: 'fill-[#ff8095]', dark: 'fill-[#f2c43f]', phase: 0.4999 },
]

function Face({ index, className, style }: { index: number; className?: string; style?: React.CSSProperties }) {
  const look = LOOKS[index]!
  return (
    <div className={cn('absolute inset-0 overflow-hidden', look.ground, className)} style={style}>
      <svg viewBox="-1 -1 2 2" aria-hidden className="absolute -top-[18%] -right-[8%] h-[120%]"><circle r="1" className={look.dark} /><path d={litPath(look.phase)} className={look.moon} /></svg>
      <p className="poster absolute bottom-[8%] left-[6%] text-[clamp(3rem,8.5vw,7.5rem)]">{tiers[index]!.name}</p>
      <p className="absolute top-[9%] left-[7%] text-sm font-semibold sm:text-lg">CineMoon</p>
    </div>
  )
}

/** One card that is both tiers: like a lenticular postcard, it changes picture as it turns. */
export function MemberCard() {
  const [vip, setVip] = useState(false)
  const { ref, ...tilt } = useTilt<HTMLDivElement>((px, style) => style.setProperty('--turn', Math.min(1, Math.max(0, (px - 0.3) * 2.5)).toFixed(3)))
  return (
    <div>
      <div className="[perspective:1400px]" {...tilt} onPointerLeave={() => { tilt.onPointerLeave(); ref.current?.style.setProperty('--turn', vip ? '1' : '0') }}>
        <div ref={ref} style={{ '--turn': 0 } as React.CSSProperties} className="relative aspect-[1.6] w-full [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] overflow-hidden rounded-[2rem] shadow-[0_3rem_6rem_-1rem_#0a0220] transition-transform duration-300 ease-out">
          <Face index={0} />
          <Face index={1} className="lens" />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#ffffff24_0_1px,transparent_1px_9px)]" />
          <div className="foil absolute inset-0 opacity-25!" />
        </div>
      </div>
      <div role="group" aria-label="Hạng thẻ" className="mt-7 flex flex-wrap gap-3">
        {tiers.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={vip === (i === 1)} onClick={() => { setVip(i === 1); ref.current?.style.setProperty('--turn', String(i)) }} className="eclipse h-12 rounded-full border-2 border-current/35 px-6 font-semibold aria-pressed:border-transparent aria-pressed:bg-moon aria-pressed:text-[#1c0942]">Thẻ {name}</button>
        ))}
      </div>
    </div>
  )
}

export function Perks() {
  return (
    <div className="grid gap-12">
      {tiers.map(({ name, condition, perks }) => (
        <section key={name}>
          <h3 className="poster text-5xl text-moon">{name}</h3>
          <p className="mt-2 text-lg text-ice">{condition}</p>
          <ul className="mt-5 grid gap-3 text-xl leading-snug font-medium">{perks.map((perk) => <li key={perk}>{perk}</li>)}</ul>
        </section>
      ))}
    </div>
  )
}
