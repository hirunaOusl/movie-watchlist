import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  Check,
  CheckCircle2,
  Film,
  Plus,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import api, { getMovies, getPosterUrl } from '../services/api'

function formatAddedDate(dateValue) {
  if (!dateValue) return ''

  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return ''

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function Watchlist() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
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
    const loadWatchlist = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getMovies()
        setMovies(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load your watchlist. Please check the backend server.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadWatchlist()
  }, [])

  const handleStatusUpdate = async (movie, nextStatus) => {
    try {
      setUpdatingId(movie.id)
      const updates =
        nextStatus === 'WATCHED'
          ? {
              status: 'WATCHED',
              watchedDate: new Date().toISOString().slice(0, 10),
            }
          : { status: nextStatus }

      const response = await api.put(`/movies/${movie.id}`, updates)
      const updated = response.data.data

      setMovies((prev) =>
        prev.map((item) => (item.id === movie.id ? updated : item))
      )

      showToast(
        nextStatus === 'WATCHED'
          ? `"${movie.title}" marked as Watched`
          : `Started watching "${movie.title}"`
      )
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Unable to update status right now.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const watchingMovies = movies.filter((m) => m.status === 'WATCHING')
  const plannedMovies = movies.filter((m) => m.status === 'PLANNED')
  const totalInQueue = watchingMovies.length + plannedMovies.length

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] sm:text-[32px] sm:leading-[40px]">
            Watchlist
          </h1>
          <p className="mt-1 text-sm text-[#A3ABBF]">
            Movies you are currently watching or planning to watch next.
          </p>
        </div>

        {!loading && !error && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B475C] bg-surface px-4 py-2 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] tabular-nums">
            {totalInQueue} {totalInQueue === 1 ? 'movie' : 'movies'} in queue
          </span>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#A3ABBF]">
          <LoaderCircle size={22} className="animate-spin" />
          Loading your watchlist...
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

      {/* Watchlist Content */}
      {!loading && !error && (
        totalInQueue > 0 ? (
          <>
            {/* Currently Watching */}
            <section className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-[#3C2F00] px-3 py-1 text-xs font-semibold tracking-[0.4px] text-[#FFF0CA]">
                  WATCHING
                </span>
                <h2 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-[#F9FAFB]">
                  In progress ({watchingMovies.length})
                </h2>
              </div>

              {watchingMovies.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {watchingMovies.map((movie) => (
                    <InProgressCard
                      key={movie.id}
                      movie={movie}
                      disabled={updatingId === movie.id}
                      onMarkWatched={() =>
                        handleStatusUpdate(movie, 'WATCHED')
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#3B475C] px-5 py-8 text-center text-sm text-[#A3ABBF]">
                  No movies currently in progress. Click &ldquo;Start
                  watching&rdquo; on any planned movie below to begin.
                </div>
              )}
            </section>

            {/* Planned Queue */}
            <section className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-[#003061] px-3 py-1 text-xs font-semibold tracking-[0.4px] text-[#D5E3FF]">
                  PLANNED
                </span>
                <h2 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-[#F9FAFB]">
                  Up next ({plannedMovies.length})
                </h2>
              </div>

              {plannedMovies.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {plannedMovies.map((movie) => (
                    <PlannedCard
                      key={movie.id}
                      movie={movie}
                      disabled={updatingId === movie.id}
                      onStartWatching={() =>
                        handleStatusUpdate(movie, 'WATCHING')
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#3B475C] px-5 py-8 text-center text-sm text-[#A3ABBF]">
                  No planned movies waiting in your queue.
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#3B475C] px-5 text-center">
            <Bookmark size={42} className="mb-4 text-[#A3ABBF]/50" />
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Your watchlist is empty
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[#A3ABBF]">
              Add movies you plan to watch or are currently watching and they
              will appear here.
            </p>
            <Link
              to="/movies/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Plus size={18} />
              Add Movie
            </Link>
          </div>
        )
      )}

      {/* Mobile Add Button */}
      <Link
        to="/movies/new"
        aria-label="Add Movie"
        className="fixed right-5 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-black/30 transition hover:bg-primary-hover md:hidden"
      >
        <Plus size={26} />
      </Link>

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

function InProgressCard({ movie, disabled, onMarkWatched }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)
  const addedLabel = formatAddedDate(movie.addedDate)

  return (
    <article className="flex items-center gap-4 rounded-2xl border border-[#3B475C] bg-surface p-4">
      <Link
        to={`/movies/${movie.id}`}
        className="h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-[#141C2B]"
        aria-label={movie.title}
      >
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
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Link
            to={`/movies/${movie.id}`}
            className="truncate text-lg font-semibold text-[#F9FAFB] transition-colors hover:text-primary"
          >
            {movie.title}
          </Link>
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#3C2F00] px-2.5 py-1 text-xs font-semibold tracking-[0.4px] text-[#FFF0CA]">
            WATCHING
          </span>
        </div>

        <p className="text-sm text-[#A3ABBF] tabular-nums">
          {movie.releaseYear || 'Year unavailable'} ·{' '}
          {movie.genre || 'Unknown genre'}
          {movie.duration ? ` · ${movie.duration} min` : ''}
          {addedLabel ? ` · Added ${addedLabel}` : ''}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={disabled}
            onClick={onMarkWatched}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Mark watched</span>
          </button>

          <Link
            to={`/movies/${movie.id}`}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[#3B475C] px-3.5 py-1.5 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] transition-colors hover:bg-[#6E798B]"
          >
            <span>Details</span>
          </Link>
        </div>
      </div>
    </article>
  )
}

function PlannedCard({ movie, disabled, onStartWatching }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#3B475C] bg-surface transition-transform duration-200 hover:-translate-y-1">
      <Link
        to={`/movies/${movie.id}`}
        className="relative h-52 overflow-hidden bg-[#141C2B] sm:h-56"
        aria-label={movie.title}
      >
        {posterSrc && failedSrc !== posterSrc ? (
          <img
            src={posterSrc}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={() => setFailedSrc(posterSrc)}
            className="h-full w-full bg-[#141C2B] object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A3ABBF]">
            <Film size={38} />
            <span className="px-2 text-center text-xs">No Poster</span>
          </div>
        )}

        <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-full bg-[#003061] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.4px] text-[#D5E3FF]">
          PLANNED
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
        <div>
          <Link
            to={`/movies/${movie.id}`}
            className="block truncate text-sm font-semibold text-[#F9FAFB] transition-colors group-hover:text-primary"
          >
            {movie.title}
          </Link>
          <p className="mt-0.5 truncate text-xs text-[#A3ABBF] tabular-nums">
            {movie.releaseYear || 'Year unavailable'} ·{' '}
            {movie.genre || 'Unknown genre'}
            {movie.duration ? ` · ${movie.duration} min` : ''}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={onStartWatching}
          className="min-h-[34px] w-full cursor-pointer rounded-lg bg-[#3B475C] px-3 py-1.5 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] transition-colors duration-150 hover:bg-primary hover:text-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Start watching
        </button>
      </div>
    </article>
  )
}

export default Watchlist
