
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Star, Clock3, Film, Plus, RefreshCw } from 'lucide-react'
import { getMovies, getPosterUrl } from '../services/api'

function Favorites() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchFavorites = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMovies()
      setMovies(data.filter((movie) => movie.isFavorite))
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load favorite movies.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFavorites()
  }, [])

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Heart size={19} fill="currentColor" />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Your Collection
            </span>
          </div>
          <h1 className="text-3xl font-bold text-text-main">Favorites</h1>
          <p className="mt-2 text-sm text-text-muted">
            Your personally selected favorite movies.
          </p>
        </div>

        <Link
          to="/movies"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Plus size={18} />
          Browse Movies
        </Link>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-outline bg-surface p-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Heart size={22} fill="currentColor" />
        </div>
        <div>
          <p className="text-2xl font-bold text-text-main">{movies.length}</p>
          <p className="text-sm text-text-muted">Favorite Movies</p>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className="text-sm text-text-muted">Loading favorites...</div>
        </div>
      ) : error ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-outline bg-surface p-6 text-center">
          <p className="text-sm text-red-400">{error}</p>
          <button
            onClick={fetchFavorites}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : movies.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-outline bg-surface/50 px-6 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart size={30} />
          </div>
          <h2 className="text-xl font-semibold text-text-main">
            No Favorites Yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-text-muted">
            Movies you mark as favorites will appear here.
          </p>
          <Link
            to="/movies"
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Explore Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {movies.map((movie) => {
            const posterSrc = getPosterUrl(movie.posterUrl)

            return (
            <Link
              to={`/movies/${movie.id}`}
              key={movie.id}
              className="group overflow-hidden rounded-xl border border-outline bg-surface transition hover:-translate-y-1 hover:border-primary/60"
            >
              <div className="relative aspect-[2/3] overflow-hidden bg-surface-low">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-text-muted">
                  <Film size={38} />
                  <span className="px-3 text-center text-xs">No Poster</span>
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

                <div className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-primary">
                  <Heart size={16} fill="currentColor" />
                </div>

                {movie.rating != null && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs font-semibold text-rating">
                    <Star size={13} fill="currentColor" />
                    {movie.rating}/10
                  </div>
                )}
              </div>

              <div className="space-y-2 p-3">
                <h3 className="truncate text-sm font-semibold text-text-main">
                  {movie.title}
                </h3>
                <p className="truncate text-xs text-text-muted">
                  {movie.releaseYear} · {movie.genre}
                </p>
                <div className="flex items-center gap-1 text-xs text-text-muted">
                  <Clock3 size={13} />
                  {movie.duration} min
                </div>
              </div>
            </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Favorites
