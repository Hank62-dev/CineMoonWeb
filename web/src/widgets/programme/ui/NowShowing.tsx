import { MovieCard, type Movie } from '@/entities/movie'

export function NowShowing({ movies, featureFirst = false }: { movies: Movie[]; featureFirst?: boolean }) {
  if (movies.length === 0) return <p className="text-muted-foreground">Rạp đang cập nhật lịch phim. Quay lại sau ít phút nhé.</p>
  return (
    <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
      {movies.map((movie, i) => <MovieCard key={movie.id} movie={movie} large={featureFirst && i === 0} />)}
    </div>
  )
}
