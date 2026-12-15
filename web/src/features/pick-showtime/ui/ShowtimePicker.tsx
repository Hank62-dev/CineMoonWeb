'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useState } from 'react'
import { cinemasQuery, showtimesQuery } from '@/entities/theater'
import { messageOf } from '@/shared/api/problem'
import { formatClock, formatDay } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { MoonPhase } from '@/shared/ui/moon-phase'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { byCinema, daysOf } from '../model/group'

const EVERYWHERE = 'all'

/** Pick a day, a city and a time for one film. */
export function ShowtimePicker({ movieId }: { movieId: string }) {
  const showtimes = useQuery(showtimesQuery({ movieId }))
  const cinemas = useQuery(cinemasQuery)
  const [chosenDay, setDay] = useState<string>()
  const [city, setCity] = useState(EVERYWHERE)

  if (showtimes.error ?? cinemas.error) {
    return <div className="grid justify-items-start gap-4"><p>{messageOf(showtimes.error ?? cinemas.error)}</p><Button variant="outline" onClick={() => { void showtimes.refetch(); void cinemas.refetch() }}>Tải lại suất chiếu</Button></div>
  }
  if (!showtimes.data || !cinemas.data) return <div className="grid gap-4"><Skeleton className="h-20" /><Skeleton className="h-40" /></div>
  const days = daysOf(showtimes.data)
  const day = chosenDay ?? days[0]?.key
  if (!day) return <p className="text-muted-foreground">Phim này chưa có suất chiếu trong bảy ngày tới.</p>
  const places = byCinema(showtimes.data, cinemas.data.filter((c) => city === EVERYWHERE || c.city === city), day)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <ToggleGroup type="single" aria-label="Ngày xem" value={day} onValueChange={(value) => value && setDay(value)} spacing={2} className="-mx-5 flex w-auto max-w-[100vw] justify-start overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {days.map(({ key, iso }) => {
            const { weekday, date } = formatDay(iso)
            return (
              <ToggleGroupItem key={key} value={key} className="h-auto shrink-0 flex-col gap-1.5 rounded-lg px-4 py-3 data-[state=on]:bg-plum data-[state=on]:text-foreground">
                <MoonPhase date={new Date(iso)} className="size-7" />
                <span className="text-sm first-letter:uppercase">{weekday}</span>
                <span className="text-sm text-muted-foreground">{date}</span>
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger aria-label="Thành phố" className="h-11! w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={EVERYWHERE}>Tất cả thành phố</SelectItem>
            {[...new Set(cinemas.data.map((c) => c.city))].map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {places.length === 0 && <p className="mt-8 text-muted-foreground">Không có suất ở đây trong ngày này. Thử ngày khác hoặc thành phố khác.</p>}
      <ul className="mt-6 divide-y">
        {places.map(({ cinema, times }) => (
          <li key={cinema.id} className="grid gap-3 py-5 sm:grid-cols-[14rem_1fr]">
            <h3 className="pt-2 font-semibold">{cinema.name}</h3>
            <ul className="flex flex-wrap gap-2">
              {times.map((s) => (
                <li key={s.id}>
                  <Button asChild variant="outline" className="tabular-nums"><Link href={`/dat-ve/${s.id}`}>{formatClock(s.startsAt)}<span className="font-normal text-muted-foreground">{s.format}</span></Link></Button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
