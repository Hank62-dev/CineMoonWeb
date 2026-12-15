'use client'

import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import Link from 'next/link'
import { useState } from 'react'
import { cinemasQuery, showtimesQuery } from '@/entities/theater'
import { messageOf } from '@/shared/api/problem'
import { formatClock, formatDay, hourOf } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { MoonPhase } from '@/shared/ui/moon-phase'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { byCinema, daysOf } from '../model/group'

const EVERYWHERE = 'all'
const OPENS = 8
const CLOSES = 24
const MARKS = [9, 12, 15, 18, 21]
/** How far along the evening a time sits, in percent. */
const along = (hour: number) => ((Math.min(CLOSES, Math.max(OPENS, hour)) - OPENS) / (CLOSES - OPENS)) * 100

/** The least distance between two times, so that neither covers the other. */
const APART = 10
const LAST = 95.5
/** Places the times of one cinema in order, moving them only as far as they need to stay readable. */
function spread(hours: number[]): number[] {
  const at = hours.map((h) => Math.min(LAST, Math.max(100 - LAST, along(h))))
  for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i]!, at[i - 1]! + APART)
  for (let i = at.length - 1, most = LAST; i >= 0; i--, most -= APART) at[i] = Math.min(at[i]!, most)
  return at
}

/** Pick a day, a city and a time. Every showing sits on one line from morning to midnight, so cinemas compare at a glance. */
export function ShowtimePicker({ movieId }: { movieId: string }) {
  const showtimes = useQuery(showtimesQuery({ movieId }))
  const cinemas = useQuery(cinemasQuery)
  const [chosenDay, setDay] = useState<string>()
  const [city, setCity] = useState(EVERYWHERE)

  if (showtimes.error ?? cinemas.error) {
    return <div className="grid justify-items-start gap-4"><p>{messageOf(showtimes.error ?? cinemas.error)}</p><Button variant="outline" onClick={() => { void showtimes.refetch(); void cinemas.refetch() }}>Tải lại suất chiếu</Button></div>
  }
  if (!showtimes.data || !cinemas.data) return <div className="grid gap-4"><Skeleton className="h-28" /><Skeleton className="h-64" /></div>
  const days = daysOf(showtimes.data)
  const day = chosenDay ?? days[0]?.key
  if (!day) return <p className="text-lg text-muted-foreground">Phim này chưa có suất chiếu trong bảy ngày tới.</p>
  const places = byCinema(showtimes.data, cinemas.data.filter((c) => city === EVERYWHERE || c.city === city), day)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <ToggleGroup type="single" aria-label="Ngày xem" value={day} onValueChange={(value) => value && setDay(value)} spacing={2} className="-mx-5 flex w-auto max-w-[100vw] justify-start overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {days.map(({ key, iso }) => {
            const { weekday, date } = formatDay(iso)
            return (
              <ToggleGroupItem key={key} value={key} className="eclipse h-36 w-24 flex-col gap-2 rounded-full! bg-velvet px-2! [--eclipse:var(--plum)] data-[state=on]:bg-moon data-[state=on]:text-[#1c0942]">
                <MoonPhase date={new Date(iso)} className="size-9!" />
                <span className="poster text-2xl">{date}</span>
                <span className="text-xs font-medium first-letter:uppercase">{weekday}</span>
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger aria-label="Thành phố" className="h-13! w-60"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={EVERYWHERE}>Tất cả thành phố</SelectItem>
            {[...new Set(cinemas.data.map((c) => c.city))].map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {places.length === 0 && <p className="mt-10 text-lg text-muted-foreground">Không có suất ở đây trong ngày này. Thử ngày khác hoặc thành phố khác.</p>}
      {places.length > 0 && (
        <div className="relative mt-10">
          <div aria-hidden className="relative ml-72 hidden h-8 text-sm font-medium text-muted-foreground lg:block">{MARKS.map((hour) => <span key={hour} className="absolute -translate-x-1/2" style={{ left: `${along(hour)}%` }}>{hour} giờ</span>)}</div>
          <ul>
            {places.map(({ cinema, times }) => {
              const at = spread(times.map((s) => hourOf(s.startsAt)))
              return (
              <li key={cinema.id} className="grid gap-3 py-4 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-center lg:gap-0 lg:py-1.5">
                <h3 className="poster text-2xl">{cinema.name.replace(/^CineMoon /, '')}</h3>
                <ul className="flex flex-wrap gap-2 lg:relative lg:block lg:h-14">
                  <li aria-hidden className="absolute inset-x-0 top-1/2 hidden h-1 -translate-y-1/2 rounded-full bg-linear-to-r from-velvet via-plum to-moon lg:block" />
                  {times.map((s, i) => (
                    <li key={s.id} className="lg:absolute lg:top-1/2 lg:-translate-1/2 lg:hover:z-10 lg:has-focus-visible:z-10" style={{ left: `${at[i]}%` }}>
                      <Link href={`/dat-ve/${s.id}`} aria-label={`${formatClock(s.startsAt)}, ${s.format}, ${cinema.name}`}
                        className={cn('eclipse flex h-12 items-center gap-1.5 rounded-full bg-milk px-4 font-semibold text-[#1c0942] tabular-nums shadow-[0_0_0_4px_var(--background)]', i % 2 === 1 && 'lg:bg-ice')}>
                        {formatClock(s.startsAt)}<span className="text-xs opacity-75">{s.format}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
