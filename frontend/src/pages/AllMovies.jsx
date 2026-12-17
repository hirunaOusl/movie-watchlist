
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  Film,
  Star,
  Heart,
  CalendarDays,
  Clock3,
  X,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { getMovies, getPosterUrl } from '../services/api'

const statusOptions = [
  { label: 'All Movies', value: 'ALL' },
  { label: 'Planned', value: 'PLANNED' },
  { label: 'Watching', value: 'WATCHING' },
  { label: 'Watched', value: 'WATCHED' },
]

function AllMovies() {
  const [movies, setMovies] = useState([])
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('ALL')
  const [year, setYear] = useState('ALL')
  const [rating, setRating] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadMovies = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getMovies()
        setMovies(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load movies. Please check the backend server.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadMovies()
  }, [])

  const genres = useMemo(
    () => [...new Set(movies.map((movie) => movie.genre).filter(Boolean))].sort(),
    [movies]
  )

  const years = useMemo(
    () =>
      [...new Set(movies.map((movie) => movie.releaseYear).filter(Boolean))]
        .sort((a, b) => Number(b) - Number(a)),
    [movies]
  )

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesSearch = movie.title
        ?.toLowerCase()
        .includes(search.trim().toLowerCase())

      const matchesGenre =
        genre === 'ALL' || movie.genre === genre

      const matchesYear =
        year === 'ALL' || String(movie.releaseYear) === year

      const matchesStatus =
        status === 'ALL' || movie.status === status

      const matchesRating =
        rating === 'ALL' || Number(movie.rating) === Number(rating)

      return (
        matchesSearch &&
        matchesGenre &&
        matchesYear &&
        matchesStatus &&
        matchesRating
      )
    })
  }, [movies, search, genre, year, status, rating])

  const clearFilters = () => {
    setSearch('')
    setGenre('ALL')
    setYear('ALL')
    setRating('ALL')
    setStatus('ALL')
  }

  const hasFilters =
    search || genre !== 'ALL' || year !== 'ALL' ||
    rating !== 'ALL' || status !== 'ALL'

  const statusStyle = {
    PLANNED: 'bg-blue-500/15 text-blue-400',
    WATCHING: 'bg-yellow-500/15 text-yellow-400',
    WATCHED: 'bg-green-500/15 text-green-400',
  }

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">
            All Movies
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Your personal movie collection
          </p>
          <p className="mt-2 text-sm text-text-muted">
            {filteredMovies.length} of {movies.length} movies
          </p>
        </div>

        <Link
          to="/movies/new"
          className="hidden items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover md:inline-flex"
        >
          <Plus size={18} />
          Add Movie
        </Link>
      </div>

      {/* Search */}
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movies by title..."
            className="w-full rounded-xl border border-outline bg-surface py-3 pl-12 pr-4 text-sm text-text-main outline-none placeholder:text-text-muted focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[600px]">
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="min-w-0 rounded-xl border border-outline bg-surface px-3 py-3 text-sm text-text-main outline-none focus:border-primary"
          >
            <option value="ALL">All Genres</option>
            {genres.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="min-w-0 rounded-xl border border-outline bg-surface px-3 py-3 text-sm text-text-main outline-none focus:border-primary"
          >
            <option value="ALL">All Years</option>
            {years.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="min-w-0 rounded-xl border border-outline bg-surface px-3 py-3 text-sm text-text-main outline-none focus:border-primary"
          >
            <option value="ALL">All Ratings</option>
            {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((item) => (
              <option key={item} value={item}>{item}/10</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="min-w-0 rounded-xl border border-outline bg-surface px-3 py-3 text-sm text-text-main outline-none focus:border-primary"
          >
            <option value="ALL">All Status</option>
            <option value="PLANNED">Planned</option>
            <option value="WATCHING">Watching</option>
            <option value="WATCHED">Watched</option>
          </select>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setStatus(option.value)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-medium transition ${
              status === option.value
                ? 'bg-primary text-white'
                : 'border border-outline bg-surface text-text-muted hover:text-white'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-text-muted">
          <LoaderCircle className="animate-spin" size={22} />
          Loading movies...
        </div>
      )}

      {/* Error */}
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

      {/* Movie Grid */}
      {!loading && !error && (
        <>
          {filteredMovies.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredMovies.map((movie) => {
                const posterSrc = getPosterUrl(movie.posterUrl)

                return (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  className="group min-w-0 overflow-hidden rounded-xl border border-outline/70 bg-surface transition hover:-translate-y-1 hover:border-primary/60"
                >
                  {/* Poster */}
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

                    {movie.isFavorite && (
                      <div className="absolute right-3 top-3 rounded-full bg-black/60 p-2">
                        <Heart size={16} className="fill-primary text-primary" />
                      </div>
                    )}

                    {movie.rating != null && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs font-semibold text-rating">
                        <Star size={13} className="fill-rating" />
                        {movie.rating}/10
                      </div>
                    )}
                  </div>

                  {/* Movie Information */}
                  <div className="space-y-3 p-3">
                    <div>
                      <h3 className="truncate text-sm font-semibold text-text-main group-hover:text-primary">
                        {movie.title}
                      </h3>
                      <p className="mt-1 truncate text-xs text-text-muted">
                        {movie.releaseYear || 'Year unavailable'} · {movie.genre || 'Unknown genre'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                          statusStyle[movie.status] || 'bg-gray-500/15 text-gray-400'
                        }`}
                      >
                        {movie.status || 'UNKNOWN'}
                      </span>

                      <span className="flex items-center gap-1 text-xs text-text-muted">
                        <Clock3 size={12} />
                        {movie.duration ? `${movie.duration} min` : '--'}
                      </span>
                    </div>
                  </div>
                </Link>
                )
              })}
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-outline px-5 text-center">
              <Film size={42} className="mb-4 text-text-muted/50" />
              <h3 className="text-lg font-semibold text-text-main">
                {movies.length === 0 ? 'No movies yet' : 'No movies found'}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-text-muted">
                {movies.length === 0
                  ? 'Start building your collection by adding your first movie.'
                  : 'Try changing your search or filters.'}
              </p>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 flex items-center gap-2 text-sm font-medium text-primary hover:text-red-400"
                >
                  <X size={16} />
                  Clear Filters
                </button>
              )}

              {movies.length === 0 && (
                <Link
                  to="/movies/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  <Plus size={18} />
                  Add Your First Movie
                </Link>
              )}
            </div>
          )}
        </>
      )}

      {/* Mobile Add Button */}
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

export default AllMovies
