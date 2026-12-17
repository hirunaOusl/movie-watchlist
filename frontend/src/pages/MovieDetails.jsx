
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Film,
  Heart,
  Pencil,
  Star,
  UserRound,
  RefreshCw,
} from 'lucide-react'
import { getMovieById, getPosterUrl } from '../services/api'

function MovieDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [movie, setMovie] = useState(null)
  const [posterError, setPosterError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true)
        setError('')
        setPosterError(false)
        const data = await getMovieById(id)
        setMovie(data)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load movie details.')
      } finally {
        setLoading(false)
      }
    }

    fetchMovie()
  }, [id])

  const statusStyles = {
    PLANNED: 'bg-blue-500/15 text-blue-400',
    WATCHING: 'bg-yellow-500/15 text-yellow-400',
    WATCHED: 'bg-green-500/15 text-green-400',
  }

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-text-muted">
        Loading movie details...
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
        <Film size={42} className="text-text-muted" />
        <p className="text-sm text-red-400">{error || 'Movie not found.'}</p>
        <button
          onClick={() => navigate('/movies')}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Back to Movies
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-text-muted transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="flex items-center gap-2">
          <Link
            to="/movies"
            className="rounded-lg border border-outline p-2.5 text-text-muted transition hover:border-primary hover:text-white"
            title="Browse movies"
          >
            <Heart size={18} fill={movie.isFavorite ? 'currentColor' : 'none'} />
          </Link>
          <Link
            to={`/movies/${movie.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <Pencil size={16} />
            Edit Movie
          </Link>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[280px_1fr] lg:grid-cols-[340px_1fr]">
        <div className="mx-auto w-full max-w-[280px] md:mx-0 md:max-w-none">
          <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-outline bg-surface">
            {getPosterUrl(movie.posterUrl) && !posterError ? (
              <img
                src={getPosterUrl(movie.posterUrl)}
                alt={movie.title}
                onError={() => setPosterError(true)}
                className="h-full w-full bg-surface object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-text-muted">
                <Film size={56} />
                <span className="text-sm">No Poster Available</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[movie.status] || 'bg-surface text-text-muted'}`}>
                {movie.status}
              </span>
              {movie.isFavorite && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <Heart size={13} fill="currentColor" />
                  Favorite
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold leading-tight text-text-main md:text-4xl">
              {movie.title}
            </h1>

            <p className="mt-3 text-text-muted">
              {movie.releaseYear} <span className="mx-2">·</span> {movie.genre}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-outline bg-surface p-4">
              <Clock3 size={19} className="mb-2 text-primary" />
              <p className="text-lg font-bold text-text-main">{movie.duration}</p>
              <p className="text-xs text-text-muted">Minutes</p>
            </div>

            <div className="rounded-xl border border-outline bg-surface p-4">
              <Star size={19} className="mb-2 text-rating" />
              <p className="text-lg font-bold text-text-main">
                {movie.rating != null ? `${movie.rating}/10` : 'Not rated'}
              </p>
              <p className="text-xs text-text-muted">Your Rating</p>
            </div>

            <div className="rounded-xl border border-outline bg-surface p-4">
              <CalendarDays size={19} className="mb-2 text-primary" />
              <p className="text-sm font-bold text-text-main">
                {movie.watchedDate || '—'}
              </p>
              <p className="text-xs text-text-muted">Watched Date</p>
            </div>
          </div>

          {movie.director && (
            <div className="flex items-center gap-3 rounded-xl border border-outline bg-surface p-4">
              <UserRound size={20} className="text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Director</p>
                <p className="mt-1 text-sm font-medium text-text-main">{movie.director}</p>
              </div>
            </div>
          )}

          {movie.description && (
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-text-main">Synopsis</h2>
              <p className="text-sm leading-7 text-text-muted">{movie.description}</p>
            </section>
          )}

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-main">Your Review</h2>
            <div className="min-h-24 rounded-xl border border-outline bg-surface p-4">
              {movie.review ? (
                <p className="whitespace-pre-wrap text-sm leading-7 text-text-muted">
                  {movie.review}
                </p>
              ) : (
                <p className="text-sm italic text-text-muted">No review added yet.</p>
              )}
            </div>
          </section>

          <div className="flex flex-wrap gap-2 text-xs text-text-muted">
            <span>Added to collection:</span>
            <span>{movie.addedDate || '—'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MovieDetails
