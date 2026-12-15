'use client'

import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { cinemasQuery, showtimesQuery } from '@/entities/theater'
import { daysOf } from '@/features/pick-showtime'
import { dayKey, formatClock, formatDay } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface Option { value: string; label: string }
function Step({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange} disabled={options.length === 0}>
      <SelectTrigger aria-label={label} className="h-13! w-full min-w-0 border-transparent bg-white/8"><SelectValue placeholder={label} /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}

/** Four choices, each narrowing the next: cinema, film, day, time. */
export function QuickBooking({ movies }: { movies: { id: string; title: string }[] }) {
  const router = useRouter()
  const [cinemaId, setCinema] = useState('')
  const [movieId, setMovie] = useState('')
  const [day, setDay] = useState('')
  const [showtimeId, setShowtime] = useState('')
  const cinemas = useQuery(cinemasQuery)
  const showtimes = useQuery({ ...showtimesQuery({ cinemaId }), enabled: !!cinemaId }).data ?? []
  const ofMovie = showtimes.filter((s) => s.movieId === movieId)
  const ofDay = ofMovie.filter((s) => dayKey(s.startsAt) === day)
  const playing = new Set(showtimes.map((s) => s.movieId))

  return (
    <section aria-labelledby="quick-booking" className="shell">
      <div className="rounded-xl bg-velvet p-5 sm:p-6">
        <h2 id="quick-booking" className="text-lg font-semibold">Đặt vé nhanh</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
          <Step label="Chọn rạp" value={cinemaId} onChange={(v) => { setCinema(v); setMovie(''); setDay(''); setShowtime('') }} options={cinemas.data?.map((c) => ({ value: c.id, label: c.name })) ?? []} />
          <Step label="Chọn phim" value={movieId} onChange={(v) => { setMovie(v); setDay(''); setShowtime('') }} options={movies.filter((m) => playing.has(m.id)).map((m) => ({ value: m.id, label: m.title }))} />
          <Step label="Chọn ngày" value={day} onChange={(v) => { setDay(v); setShowtime('') }} options={daysOf(ofMovie).map(({ key, iso }) => ({ value: key, label: `${formatDay(iso).weekday}, ${formatDay(iso).date}` }))} />
          <Step label="Chọn suất" value={showtimeId} onChange={setShowtime} options={ofDay.map((s) => ({ value: s.id, label: `${formatClock(s.startsAt)} ${s.format}` }))} />
          <Button size="lg" className="sm:col-span-2 lg:col-span-1" disabled={!showtimeId} onClick={() => router.push(`/dat-ve/${showtimeId}`)}>Chọn ghế</Button>
        </div>
      </div>
    </section>
  )
}
