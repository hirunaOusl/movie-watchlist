import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Film,
  Star,
  Calendar,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { getMovies, getPosterUrl } from '../services/api'

function formatWatchedDate(dateValue) {
  if (!dateValue) return ''

  const parsedDate = new Date(dateValue)
  if (Number.isNaN(parsedDate.getTime())) return ''

  return parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function Watched() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadWatchedMovies = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getMovies({ status: 'WATCHED' })
        setMovies(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load watched movies. Please check the backend server.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadWatchedMovies()
  }, [])

  const sortedMovies = useMemo(() => {
    return [...movies].sort((a, b) => {
      const dateA = new Date(a.watchedDate || a.addedDate || 0).getTime()
      const dateB = new Date(b.watchedDate || b.addedDate || 0).getTime()
      return dateB - dateA
    })
  }, [movies])

  const averageRating = useMemo(() => {
    const rated = movies.filter(
      (m) =>
        m.rating !== null &&
        m.rating !== undefined &&
        m.rating !== '' &&
        Number.isFinite(Number(m.rating))
    )

    if (rated.length === 0) return '0.0'

    const sum = rated.reduce((acc, m) => acc + Number(m.rating), 0)
    return (sum / rated.length).toFixed(1)
  }, [movies])

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] sm:text-[32px] sm:leading-[40px]">
            Watched history
          </h1>
          <p className="mt-1 text-sm text-[#A3ABBF]">
            Completed films with your recorded watch dates, ratings, and
            personal reviews.
          </p>
        </div>

        {!loading && !error && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B475C] bg-surface px-4 py-2 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] tabular-nums">
            {movies.length} completed · {averageRating} avg
          </span>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#A3ABBF]">
          <LoaderCircle size={22} className="animate-spin" />
          Loading watched movies...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#F87171]/40 bg-[#690005]/40 p-8 text-center">
          <AlertCircle size={32} className="text-[#F87171]" />
          <p className="text-sm text-[#FFDAD6]">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Watched List with Review Snippets */}
      {!loading && !error && (
        sortedMovies.length > 0 ? (
          <section className="grid grid-cols-1 gap-4">
            {sortedMovies.map((movie) => (
              <WatchedHistoryItem key={movie.id} movie={movie} />
            ))}
          </section>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#3B475C] px-5 text-center">
            <CheckCircle2 size={42} className="mb-4 text-[#A3ABBF]/50" />

            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              No watched movies yet
            </h2>

            <p className="mt-2 max-w-sm text-sm text-[#A3ABBF]">
              Movies marked as watched will appear in your history with watch
              dates, ratings, and reviews.
            </p>

            <Link
              to="/movies"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Film size={18} />
              Browse Movies
            </Link>
          </div>
        )
      )}
    </div>
  )
}

function WatchedHistoryItem({ movie }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)
  const formattedDate = formatWatchedDate(movie.watchedDate)
  const hasRating =
    movie.rating !== null && movie.rating !== undefined && movie.rating !== ''
  const reviewText = movie.review?.trim() || ''

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group flex items-start gap-4 rounded-2xl border border-[#3B475C] bg-surface p-4 transition-colors duration-150 hover:border-[#6E798B] hover:bg-[#293041] sm:gap-6 sm:p-6"
    >
      <div className="aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-xl bg-[#141C2B] sm:w-24">
        {posterSrc && failedSrc !== posterSrc ? (
          <img
            src={posterSrc}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={() => setFailedSrc(posterSrc)}
            className="h-full w-full bg-[#141C2B] object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 text-[#A3ABBF]">
            <Film size={24} />
            <span className="px-1 text-center text-[10px]">No Poster</span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-[#F9FAFB] transition-colors group-hover:text-primary">
              {movie.title}
            </h2>
            <span className="inline-flex items-center rounded-full bg-[#0F2E1B] px-2.5 py-0.5 text-xs font-semibold tracking-[0.4px] text-[#BBF7D0]">
              WATCHED
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-sm text-[#A3ABBF] tabular-nums">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {formattedDate ? `Watched ${formattedDate}` : 'Date unavailable'}
            </span>

            {hasRating && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#141C2B] px-3 py-1 text-sm font-semibold text-rating tabular-nums">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                {Number(movie.rating)}/10
              </span>
            )}
          </div>
        </div>

        <p className="text-sm text-[#A3ABBF] tabular-nums">
          {movie.releaseYear || 'Year unavailable'} ·{' '}
          {movie.genre || 'Unknown genre'}
          {movie.duration ? ` · ${movie.duration} min` : ''}
          {movie.director ? ` · Dir. ${movie.director}` : ''}
        </p>

        {reviewText ? (
          <p className="mt-1 max-w-prose text-base leading-6 text-[#F9FAFB]">
            “{reviewText}”
          </p>
        ) : (
          <p className="mt-1 text-sm italic text-[#A3ABBF]/70">
            No personal review added yet.
          </p>
        )}
      </div>
    </Link>
  )
}

export default Watched
