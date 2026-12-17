
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Film, Plus, Star, Clock3, LoaderCircle, AlertCircle } from 'lucide-react'
import { getMovies, getPosterUrl } from '../services/api'

function Watchlist() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadWatchlist = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getMovies({ status: 'PLANNED' })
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

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Bookmark size={20} />
            <span className="text-sm font-semibold">YOUR COLLECTION</span>
          </div>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">
            My Watchlist
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Movies you plan to watch
          </p>
          {!loading && !error && (
            <p className="mt-2 text-sm text-text-muted">
              {movies.length} {movies.length === 1 ? 'movie' : 'movies'} in your watchlist
            </p>
          )}
        </div>

        <Link
          to="/movies/new"
          className="hidden items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover md:inline-flex"
        >
          <Plus size={18} />
          Add Movie
        </Link>
      </div>

      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-text-muted">
          <LoaderCircle size={22} className="animate-spin" />
          Loading your watchlist...
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-8 text-center">
          <AlertCircle size={32} className="text-red-400" />
          <p className="text-sm text-red-300">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        movies.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {movies.map((movie) => {
              const posterSrc = getPosterUrl(movie.posterUrl)

              return (
              <Link
                key={movie.id}
                to={`/movies/${movie.id}`}
                className="group min-w-0 overflow-hidden rounded-xl border border-outline/70 bg-surface transition hover:-translate-y-1 hover:border-primary/60"
              >
                <div className="relative aspect-[2/3] overflow-hidden bg-surface-low">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Film size={42} className="text-text-muted/40" />
                  </div>

                  {posterSrc && (
                    <img
                      src={posterSrc}
                      alt={movie.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                      className="absolute inset-0 h-full w-full bg-surface-low object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}

                  <div className="absolute left-3 top-3 rounded-md bg-blue-500/90 px-2 py-1 text-[10px] font-semibold text-white">
                    PLANNED
                  </div>

                  {movie.rating != null && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs font-semibold text-rating">
                      <Star size={13} className="fill-rating" />
                      {movie.rating}/10
                    </div>
                  )}
                </div>

                <div className="space-y-3 p-3">
                  <div>
                    <h3 className="truncate text-sm font-semibold text-text-main group-hover:text-primary">
                      {movie.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-text-muted">
                      {movie.releaseYear || 'Year unavailable'} · {movie.genre || 'Unknown genre'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <span className="flex items-center gap-1">
                      <Clock3 size={13} />
                      {movie.duration ? `${movie.duration} min` : '--'}
                    </span>
                    <span className="text-blue-400">To Watch</span>
                  </div>
                </div>
              </Link>
              )
            })}
          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-outline px-5 text-center">
            <Bookmark size={42} className="mb-4 text-text-muted/50" />
            <h3 className="text-lg font-semibold text-text-main">
              Your watchlist is empty
            </h3>
            <p className="mt-2 max-w-sm text-sm text-text-muted">
              Add movies you plan to watch and they will appear here.
            </p>
            <Link
              to="/movies"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Plus size={18} />
              Browse Movies
            </Link>
          </div>
        )
      )}

      <Link
        to="/movies/new"
        aria-label="Add Movie"
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-black/30 transition hover:bg-primary-hover md:hidden"
      >
        <Plus size={26} />
      </Link>
    </div>
  )
}

export default Watchlist
