'use client'

import { cn } from 'cn'
import { useRef, useState } from 'react'
import { formatMoney } from '@/shared/lib/format'
import { Rise } from '@/shared/ui/rise'
import { DAYS, OFFER_PRICE, offerAt } from '../model/offers'

const INNER = 34
const RING = 9
const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const at = (radius: number, hour: number) => { const a = (hour / 24) * Math.PI * 2 - Math.PI / 2; return `${(radius * Math.cos(a)).toFixed(2)} ${(radius * Math.sin(a)).toFixed(2)}` }
/** A cell of the dial: one hour of one day. */
const cell = (day: number, hour: number) => { const r = INNER + day * RING; const gap = 0.07; return `M${at(r, hour + gap)}A${r} ${r} 0 0 1 ${at(r, hour + 1 - gap)}L${at(r + RING - 1.2, hour + 1 - gap)}A${r + RING - 1.2} ${r + RING - 1.2} 0 0 0 ${at(r + RING - 1.2, hour + gap)}Z` }

/** When tickets are cheap: seven rings for the days, 24 slices for the hours. Drag the hand around it. */
export function PriceDial() {
  const [day, setDay] = useState(4)
  const [hour, setHour] = useState(22)
  const dial = useRef<SVGSVGElement>(null)
  const offer = offerAt(day, hour)

  function point(e: React.PointerEvent) {
    const box = dial.current!.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width - 0.5) * 204
    const y = ((e.clientY - box.top) / box.height - 0.5) * 204
    const turn = (Math.atan2(y, x) / (Math.PI * 2) + 1.25) % 1
    setHour(Math.floor(turn * 24) % 24)
    const ring = Math.floor((Math.hypot(x, y) - INNER) / RING)
    if (ring >= 0 && ring < 7) setDay(ring)
  }
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
      <svg ref={dial} viewBox="-102 -102 204 204" aria-hidden className="w-full max-w-[46rem] cursor-grab touch-none justify-self-center select-none active:cursor-grabbing"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); point(e) }} onPointerMove={(e) => e.buttons && point(e)}>
        {DAYS.map((name, d) => (
          <g key={name} style={{ transition: 'rotate 1.2s var(--out)', rotate: `${(d - day) * 1.6}deg` }}>
            {HOURS.map((h) => {
              const cheap = offerAt(d, h)
              const chosen = d === day && h === hour
              return <path key={h} d={cell(d, h)} className={cn('transition-[fill,opacity] duration-300', chosen ? 'fill-blush' : cheap ? (d === day ? 'fill-moon' : 'fill-[#9a78ff]') : d === day ? 'fill-[#1f0a66]' : 'fill-[#3a15a8]')} />
            })}
          </g>
        ))}
        <g style={{ rotate: `${((hour + 0.5) / 24) * 360}deg`, transition: 'rotate 0.35s var(--out)' }}><path d="M-1.100 -28L0 -99 1.100 -28Z" className="fill-white" /><circle cy="-99" r="2.600" className="fill-white" /></g>
        <circle r="30" className="fill-night" />
        <text textAnchor="middle" y="6" className="fill-moon font-display text-[19px] font-extrabold">{hour}h</text>
        {[0, 6, 12, 18].map((h) => <text key={h} textAnchor="middle" x={(Number(at(25.500, h).split(' ')[0]))} y={Number(at(25.500, h).split(' ')[1]) + 1.300} className="fill-ice text-[4px] font-semibold">{h}</text>)}
      </svg>
      <div>
        <div aria-live="polite" className="min-h-72">
          <p className="text-xl font-medium">{DAYS[day]}, {hour} giờ</p>
          <p key={offer?.name ?? 'usual'} className="poster mt-3 text-[clamp(3.25rem,8vw,7.5rem)] text-moon"><Rise text={offer?.name ?? 'Giá thường'} /></p>
          {offer
            ? <><p className="mt-4 text-2xl font-semibold tabular-nums">{formatMoney(OFFER_PRICE['2D'])} vé 2D, {formatMoney(OFFER_PRICE['3D'])} vé 3D</p><p className="mt-2 text-lg">{offer.who}</p></>
            : <p className="mt-4 text-lg">Giờ này chưa có ưu đãi. Xoay tới phần màu vàng để thấy giờ rẻ.</p>}
        </div>
        <div role="group" aria-label="Ngày trong tuần" className="mt-6 flex flex-wrap gap-2">
          {DAYS.map((name, i) => <button key={name} type="button" aria-pressed={i === day} onClick={() => setDay(i)} className="eclipse h-12 rounded-full border-2 border-current/35 px-5 font-semibold aria-pressed:border-transparent aria-pressed:bg-moon aria-pressed:text-[#1c0942]">{name}</button>)}
        </div>
        <input type="range" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} aria-label="Giờ xem" aria-valuetext={`${hour} giờ`} className="moon-range mt-6 w-full" />
      </div>
    </div>
  )
}
