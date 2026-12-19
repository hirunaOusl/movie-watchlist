import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart,
  Star,
  Film,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import api, { getMovies, getPosterUrl } from '../services/api'

const statusBadgeStyles = {
  PLANNED: 'bg-[#003061] text-[#D5E3FF]',
  WATCHING: 'bg-[#3C2F00] text-[#FFF0CA]',
  WATCHED: 'bg-[#0F2E1B] text-[#BBF7D0]',
}

function Favorites() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [removingId, setRemovingId] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const toastTimerRef = useRef(null)

  const showToast = (msg) => {
    setToastMessage(msg)
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('')
    }, 3000)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getMovies()
        const list = Array.isArray(data) ? data : []
        setMovies(list.filter((movie) => movie.isFavorite))
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load favorite movies.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadFavorites()
  }, [reloadKey])

  const handleRemoveFavorite = async (movie) => {
    try {
      setRemovingId(movie.id)
      await api.put(`/movies/${movie.id}`, { isFavorite: false })
      setMovies((prev) => prev.filter((item) => item.id !== movie.id))
      showToast(`Removed "${movie.title}" from favorites`)
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Unable to update favorite status.'
      )
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] sm:text-[32px] sm:leading-[40px]">
            Favorites
          </h1>
          <p className="mt-1 text-sm text-[#A3ABBF]">
            Your personal shelf of all-time standout films.
          </p>
        </div>

        {!loading && !error && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B475C] bg-surface px-4 py-2 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] tabular-nums">
            <Heart
              className="h-4 w-4 fill-current text-primary"
              aria-hidden="true"
            />
            {movies.length} {movies.length === 1 ? 'favorite' : 'favorites'}
          </span>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#A3ABBF]">
          <LoaderCircle size={22} className="animate-spin" />
          Loading favorites...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#F87171]/40 bg-[#690005]/40 p-8 text-center">
          <AlertCircle size={32} className="text-[#F87171]" />
          <p className="text-sm text-[#FFDAD6]">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Favorites Grid or Empty State */}
      {!loading && !error && (
        movies.length > 0 ? (
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <FavoriteCard
                key={movie.id}
                movie={movie}
                removing={removingId === movie.id}
                onRemove={() => handleRemoveFavorite(movie)}
              />
            ))}
          </section>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#3B475C] px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Heart size={30} />
            </div>
            <h2 className="text-xl font-semibold text-[#F9FAFB]">
              No Favorites Yet
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[#A3ABBF]">
              Movies you mark as favorites will appear on this shelf.
            </p>
            <Link
              to="/movies"
              className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Explore Movies
            </Link>
          </div>
        )
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-24 left-4 z-50 flex items-center gap-3 rounded-2xl border border-[#6E798B] bg-[#3B475C] px-4 py-3 text-[#F9FAFB] shadow-2xl sm:right-6 sm:left-auto lg:bottom-6"
        >
          <CheckCircle2
            className="h-5 w-5 shrink-0 text-status-watched"
            aria-hidden="true"
          />
          <span className="text-sm">{toastMessage}</span>
        </div>
      )}
    </div>
  )
}

function FavoriteCard({ movie, removing, onRemove }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)
  const hasRating =
    movie.rating !== null && movie.rating !== undefined && movie.rating !== ''

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#3B475C] bg-surface transition-transform duration-200 hover:-translate-y-1 hover:border-[#6E798B]">
      <div className="relative h-56 overflow-hidden bg-[#141C2B] sm:h-60">
        <Link
          to={`/movies/${movie.id}`}
          className="block h-full w-full"
          aria-label={movie.title}
        >
          {posterSrc && failedSrc !== posterSrc ? (
            <img
              src={posterSrc}
              alt={`${movie.title} poster`}
              loading="lazy"
              onError={() => setFailedSrc(posterSrc)}
              className="h-full w-full bg-[#141C2B] object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A3ABBF]">
              <Film size={36} />
              <span className="px-2 text-center text-xs">No Poster</span>
            </div>
          )}
        </Link>

        <span
          className={`pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.4px] ${
            statusBadgeStyles[movie.status] || 'bg-surface text-[#A3ABBF]'
          }`}
        >
          {movie.status || 'PLANNED'}
        </span>

        <button
          type="button"
          disabled={removing}
          onClick={onRemove}
          aria-label={`Remove ${movie.title} from favorites`}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background/80 text-primary backdrop-blur-md transition hover:scale-105 hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Heart className="h-4 w-4 fill-current" />
        </button>
      </div>

      <Link
        to={`/movies/${movie.id}`}
        className="flex flex-col gap-1 p-3.5"
      >
        <h2 className="truncate text-sm font-semibold text-[#F9FAFB] transition-colors group-hover:text-primary">
          {movie.title}
        </h2>

        <div className="flex items-center justify-between gap-2 text-[#A3ABBF]">
          <span className="truncate text-xs tabular-nums">
            {movie.releaseYear || '—'} · {movie.genre || 'Unknown'}
          </span>

          {hasRating ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rating tabular-nums">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {Number(movie.rating)}/10
            </span>
          ) : (
            <span className="shrink-0 text-xs font-semibold tabular-nums">
              {movie.duration ? `${movie.duration}m` : '--'}
            </span>
          )}
        </div>
      </Link>
    </article>
  )
}

export default Favorites
