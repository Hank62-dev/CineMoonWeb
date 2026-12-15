'use client'

import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { cinemasQuery, showtimesQuery } from '@/entities/theater'
import { daysOf } from '@/features/pick-showtime'
import { dayKey, formatClock, formatDay } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconSeat } from '@/shared/ui/icons'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface Option { value: string; label: string }
/** One blank in the sentence. */
function Blank({ label, hint, value, options, onChange }: { label: string; hint: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange} disabled={options.length === 0}>
      <SelectTrigger aria-label={label}
        className={cn('eclipse inline-flex h-auto! max-w-full rounded-[0.5em] border-0 bg-velvet px-[0.35em]! py-[0.06em]! align-baseline font-[inherit] text-[length:inherit]! leading-[1.15] whitespace-normal text-moon [--eclipse:var(--moon)] [--eclipse-foreground:#1c0942] disabled:opacity-100 data-[placeholder]:text-[#a487f0] [&_svg]:size-[0.4em]! [&_svg]:text-current! [&_svg]:opacity-100', value && 'bg-plum text-milk')}>
        <SelectValue placeholder={hint} />
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={8} className="max-h-80">{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}

/** Booking as one sentence with four blanks, each narrowing the next. */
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
    <section aria-label="Đặt vé nhanh" className="shell">
      <div className="font-display text-[clamp(2rem,5.6vw,5.75rem)] leading-[1.36] font-extrabold tracking-tight text-milk">
        Tôi muốn ra{' '}
        <Blank label="Chọn rạp" hint="rạp nào" value={cinemaId} onChange={(v) => { setCinema(v); setMovie(''); setDay(''); setShowtime('') }} options={cinemas.data?.map((c) => ({ value: c.id, label: c.name })) ?? []} />{' '}
        xem{' '}
        <Blank label="Chọn phim" hint="phim gì" value={movieId} onChange={(v) => { setMovie(v); setDay(''); setShowtime('') }} options={movies.filter((m) => playing.has(m.id)).map((m) => ({ value: m.id, label: m.title }))} />{' '}
        vào{' '}
        <Blank label="Chọn ngày" hint="hôm nào" value={day} onChange={(v) => { setDay(v); setShowtime('') }} options={daysOf(ofMovie).map(({ key, iso }) => ({ value: key, label: `${formatDay(iso).weekday}, ${formatDay(iso).date}` }))} />{' '}
        lúc{' '}
        <Blank label="Chọn suất" hint="mấy giờ" value={showtimeId} onChange={setShowtime} options={ofDay.map((s) => ({ value: s.id, label: `${formatClock(s.startsAt)} ${s.format}` }))} />
      </div>
      <Button size="lg" className="mt-9" disabled={!showtimeId} onClick={() => router.push(`/dat-ve/${showtimeId}`)}><IconSeat />Chọn ghế</Button>
    </section>
  )
}
