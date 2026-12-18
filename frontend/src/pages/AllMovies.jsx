import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search,
  Plus,
  Film,
  Star,
  Heart,
  ChevronDown,
  LayoutGrid,
  List,
  X,
  AlertCircle,
} from 'lucide-react'
import { getMovies, getPosterUrl } from '../services/api'

const statusBadgeStyles = {
  PLANNED: 'bg-[#003061] text-[#D5E3FF]',
  WATCHING: 'bg-[#3C2F00] text-[#FFF0CA]',
  WATCHED: 'bg-[#0F2E1B] text-[#BBF7D0]',
}

const statusLabels = {
  ALL: 'Any',
  PLANNED: 'Planned',
  WATCHING: 'Watching',
  WATCHED: 'Watched',
}

function AllMovies() {
  const [movies, setMovies] = useState([])
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') || ''

  const setSearch = (value) => {
    const nextParams = new URLSearchParams(searchParams)

    if (value.trim()) {
      nextParams.set('search', value)
    } else {
      nextParams.delete('search')
    }

    setSearchParams(nextParams, { replace: true })
  }

  const [genre, setGenre] = useState('ALL')
  const [year, setYear] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [minRating, setMinRating] = useState('ALL')
  const [sortBy, setSortBy] = useState('RECENT')
  const [viewMode, setViewMode] = useState('grid')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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
            'The Express server could not read movies.json. Check the backend terminal and retry.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadMovies()
  }, [reloadKey])

  const genres = useMemo(
    () =>
      [...new Set(movies.map((movie) => movie.genre?.trim()).filter(Boolean))].sort(),
    [movies]
  )

  const years = useMemo(
    () =>
      [
        ...new Set(
          movies.map((movie) => movie.releaseYear).filter(Boolean)
        ),
      ].sort((a, b) => Number(b) - Number(a)),
    [movies]
  )

  const filteredAndSortedMovies = useMemo(() => {
    const query = search.trim().toLowerCase()

    const filtered = movies.filter((movie) => {
      const matchesSearch =
        !query || movie.title?.toLowerCase().includes(query)

      const matchesGenre =
        genre === 'ALL' || movie.genre?.trim() === genre

      const matchesYear =
        year === 'ALL' || String(movie.releaseYear) === String(year)

      const matchesStatus =
        status === 'ALL' || movie.status === status

      const hasValidRating =
        movie.rating !== null &&
        movie.rating !== undefined &&
        movie.rating !== '' &&
        Number.isFinite(Number(movie.rating))

      const matchesRating =
        minRating === 'ALL' ||
        (hasValidRating && Number(movie.rating) >= Number(minRating))

      return (
        matchesSearch &&
        matchesGenre &&
        matchesYear &&
        matchesStatus &&
        matchesRating
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'RATING') {
        const rA = a.rating != null && a.rating !== '' ? Number(a.rating) : -1
        const rB = b.rating != null && b.rating !== '' ? Number(b.rating) : -1
        return rB - rA
      }
      if (sortBy === 'YEAR') {
        return (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0)
      }
      if (sortBy === 'TITLE') {
        return (a.title || '').localeCompare(b.title || '')
      }
      // Default: RECENT (addedDate descending)
      return (
        new Date(b.addedDate || 0).getTime() -
        new Date(a.addedDate || 0).getTime()
      )
    })
  }, [movies, search, genre, year, status, minRating, sortBy])

  const clearFilters = () => {
    setSearch('')
    setGenre('ALL')
    setYear('ALL')
    setStatus('ALL')
    setMinRating('ALL')
  }

  const hasFilters =
    Boolean(search.trim()) ||
    genre !== 'ALL' ||
    year !== 'ALL' ||
    status !== 'ALL' ||
    minRating !== 'ALL'

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] sm:text-[32px] sm:leading-[40px]">
            All movies
          </h1>
          <p className="mt-1 text-sm text-[#A3ABBF]">
            Search, filter, and organize your personal film collection.
          </p>
        </div>

        {/* Mobile Search (TopNavbar handles desktop search) */}
        <div className="relative w-full sm:w-64 md:hidden">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A3ABBF]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movies..."
            className="min-h-[42px] w-full rounded-full border border-[#3B475C] bg-[#141C2B] py-2 pr-4 pl-10 text-sm text-[#F9FAFB] outline-none placeholder:text-[#A3ABBF] focus:border-primary"
          />
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <section
        aria-label="Filters and sorting"
        className="flex flex-wrap items-center justify-between gap-4 border-y border-[#3B475C] py-4"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {/* All Pill */}
          <button
            type="button"
            aria-pressed={!hasFilters}
            onClick={clearFilters}
            className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 text-xs font-semibold tracking-[0.25px] transition-colors ${
              !hasFilters
                ? 'bg-primary text-[#F9FAFB]'
                : 'border border-[#3B475C] bg-surface text-[#F9FAFB] hover:bg-[#3B475C]'
            }`}
          >
            All ({movies.length})
          </button>

          {/* Genre Pill Select */}
          <div className="relative inline-flex items-center">
            <select
              aria-label="Filter by genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className={`min-h-[40px] cursor-pointer appearance-none rounded-full border py-1.5 pr-9 pl-4 text-xs font-semibold tracking-[0.25px] transition-colors outline-none ${
                genre !== 'ALL'
                  ? 'border-primary bg-primary/15 text-[#F9FAFB]'
                  : 'border-[#3B475C] bg-surface text-[#F9FAFB] hover:bg-[#3B475C]'
              }`}
            >
              <option value="ALL" className="bg-[#141C2B] text-[#F9FAFB]">
                Genre: All
              </option>
              {genres.map((item) => (
                <option
                  key={item}
                  value={item}
                  className="bg-[#141C2B] text-[#F9FAFB]"
                >
                  Genre: {item}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 h-4 w-4 text-[#A3ABBF]"
              aria-hidden="true"
            />
          </div>

          {/* Year Pill Select */}
          <div className="relative inline-flex items-center">
            <select
              aria-label="Filter by release year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className={`min-h-[40px] cursor-pointer appearance-none rounded-full border py-1.5 pr-9 pl-4 text-xs font-semibold tracking-[0.25px] transition-colors outline-none ${
                year !== 'ALL'
                  ? 'border-primary bg-primary/15 text-[#F9FAFB]'
                  : 'border-[#3B475C] bg-surface text-[#F9FAFB] hover:bg-[#3B475C]'
              }`}
            >
              <option value="ALL" className="bg-[#141C2B] text-[#F9FAFB]">
                Year: All
              </option>
              {years.map((item) => (
                <option
                  key={item}
                  value={String(item)}
                  className="bg-[#141C2B] text-[#F9FAFB]"
                >
                  Year: {item}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 h-4 w-4 text-[#A3ABBF]"
              aria-hidden="true"
            />
          </div>

          {/* Status Pill Select */}
          <div className="relative inline-flex items-center">
            <select
              aria-label="Filter by watch status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`min-h-[40px] cursor-pointer appearance-none rounded-full border py-1.5 pr-9 pl-4 text-xs font-semibold tracking-[0.25px] transition-colors outline-none ${
                status !== 'ALL'
                  ? 'border-primary bg-primary/15 text-[#F9FAFB]'
                  : 'border-[#3B475C] bg-surface text-[#F9FAFB] hover:bg-[#3B475C]'
              }`}
            >
              {Object.entries(statusLabels).map(([val, label]) => (
                <option
                  key={val}
                  value={val}
                  className="bg-[#141C2B] text-[#F9FAFB]"
                >
                  Status: {label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 h-4 w-4 text-[#A3ABBF]"
              aria-hidden="true"
            />
          </div>

          {/* Rating Pill Select */}
          <div className="relative inline-flex items-center">
            <Star
              className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-rating"
              aria-hidden="true"
            />
            <select
              aria-label="Filter by minimum rating"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className={`min-h-[40px] cursor-pointer appearance-none rounded-full border py-1.5 pr-8 pl-9 text-xs font-semibold tracking-[0.25px] transition-colors outline-none ${
                minRating !== 'ALL'
                  ? 'border-rating bg-rating/15 text-[#F9FAFB]'
                  : 'border-[#3B475C] bg-surface text-[#F9FAFB] hover:bg-[#3B475C]'
              }`}
            >
              <option value="ALL" className="bg-[#141C2B] text-[#F9FAFB]">
                Rating: Any
              </option>
              {[9, 8, 7, 6, 5].map((score) => (
                <option
                  key={score}
                  value={String(score)}
                  className="bg-[#141C2B] text-[#F9FAFB]"
                >
                  Rating: {score}+
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#A3ABBF]"
              aria-hidden="true"
            />
          </div>

          {/* Active Search Chip */}
          {search.trim() && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-primary bg-primary/15 px-3.5 text-xs font-semibold text-[#F9FAFB] transition hover:bg-primary/25"
            >
              <span>&ldquo;{search.trim()}&rdquo;</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Right Controls: Count + Sort + View Switcher */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span className="text-sm text-[#A3ABBF] tabular-nums">
            Showing {filteredAndSortedMovies.length} of {movies.length} movies
          </span>

          <label className="sr-only" htmlFor="sort-select">
            Sort movies
          </label>
          <div className="relative inline-flex items-center">
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-[40px] cursor-pointer appearance-none rounded-xl border border-[#3B475C] bg-surface py-2 pr-8 pl-3.5 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="RECENT" className="bg-[#141C2B]">
                Recently added
              </option>
              <option value="RATING" className="bg-[#141C2B]">
                Highest rated
              </option>
              <option value="YEAR" className="bg-[#141C2B]">
                Release year
              </option>
              <option value="TITLE" className="bg-[#141C2B]">
                Title A–Z
              </option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#A3ABBF]"
              aria-hidden="true"
            />
          </div>

          <div
            className="flex items-center rounded-xl border border-[#3B475C] bg-surface p-1"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#3B475C] text-[#F9FAFB]'
                  : 'text-[#A3ABBF] hover:text-[#F9FAFB]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#3B475C] text-[#F9FAFB]'
                  : 'text-[#A3ABBF] hover:text-[#F9FAFB]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Loading Skeleton State */}
      {loading && (
        <section
          aria-label="Loading movies"
          className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        >
          {Array.from({ length: 6 }, (_, idx) => (
            <div
              key={idx}
              className="animate-pulse overflow-hidden rounded-2xl border border-[#3B475C] bg-surface"
            >
              <div className="aspect-[2/3] bg-[#3B475C]" />
              <div className="flex flex-col gap-2 p-4">
                <div className="h-5 w-3/4 rounded-md bg-[#3B475C]" />
                <div className="h-4 w-1/2 rounded-md bg-[#3B475C]" />
              </div>
            </div>
          ))}
        </section>
      )}

      {/* API Error State */}
      {!loading && error && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#F87171] bg-[#690005] p-6"
        >
          <div className="flex items-center gap-4">
            <AlertCircle
              className="h-6 w-6 shrink-0 text-[#FFDAD6]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-lg font-semibold text-[#FFDAD6]">
                Could not load movies from GET /api/movies
              </h2>
              <p className="mt-0.5 text-sm text-[#FFDAD6]/90">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="min-h-[44px] shrink-0 cursor-pointer rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:bg-primary-hover"
          >
            Retry request
          </button>
        </section>
      )}

      {/* Populated Grid / List or Empty State */}
      {!loading && !error && (
        <>
          {filteredAndSortedMovies.length > 0 ? (
            viewMode === 'grid' ? (
              <section className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {filteredAndSortedMovies.map((movie) => (
                  <MovieGridCard key={movie.id} movie={movie} />
                ))}
              </section>
            ) : (
              <section className="flex flex-col gap-3">
                {filteredAndSortedMovies.map((movie) => (
                  <MovieListItem key={movie.id} movie={movie} />
                ))}
              </section>
            )
          ) : (
            <section className="flex flex-col items-center gap-4 rounded-2xl border border-[#3B475C] bg-surface p-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#293041] text-[#A3ABBF]">
                <Film className="h-8 w-8" aria-hidden="true" />
              </div>

              <h2 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-[#F9FAFB]">
                {movies.length === 0
                  ? 'No movies in your collection yet'
                  : 'No movies match these filters'}
              </h2>

              <p className="max-w-md text-sm text-[#A3ABBF]">
                {movies.length === 0
                  ? 'Start building your personal cinema vault by adding your first title.'
                  : 'Try clearing one or more active filters, or add a new title manually to your collection.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] cursor-pointer rounded-xl bg-[#3B475C] px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:bg-[#6E798B]"
                  >
                    Clear filters
                  </button>
                )}

                <Link
                  to="/movies/new"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:bg-primary-hover"
                >
                  Add movie
                </Link>
              </div>
            </section>
          )}
        </>
      )}

      {/* Mobile Add Button */}
      <Link
        to="/movies/new"
        aria-label="Add Movie"
        className="fixed right-5 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-black/30 transition hover:bg-primary-hover md:hidden"
      >
        <Plus size={26} />
      </Link>
    </div>
  )
}

function MovieGridCard({ movie }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)
  const hasRating =
    movie.rating !== null && movie.rating !== undefined && movie.rating !== ''

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#3B475C] bg-surface transition-transform duration-200 hover:-translate-y-1 hover:border-[#6E798B]"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-[#141C2B]">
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
            <Film size={38} />
            <span className="px-2 text-center text-xs">No Poster</span>
          </div>
        )}

        <span
          className={`absolute top-3 left-3 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-[0.4px] ${
            statusBadgeStyles[movie.status] || 'bg-surface text-[#A3ABBF]'
          }`}
        >
          {movie.status || 'PLANNED'}
        </span>

        {movie.isFavorite && (
          <span className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-background/75 text-primary">
            <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5 p-3.5">
        <h2 className="truncate text-base font-semibold text-[#F9FAFB] transition-colors group-hover:text-primary">
          {movie.title}
        </h2>

        <div className="flex items-center justify-between gap-2 text-[#A3ABBF]">
          <span className="truncate text-sm tabular-nums">
            {movie.releaseYear || '—'} · {movie.genre || 'Unknown'}
          </span>

          {hasRating ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rating tabular-nums">
              <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              {Number(movie.rating)}
            </span>
          ) : (
            <span className="shrink-0 text-xs font-semibold tabular-nums">
              {movie.duration ? `${movie.duration}m` : '--'}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

function MovieListItem({ movie }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)
  const hasRating =
    movie.rating !== null && movie.rating !== undefined && movie.rating !== ''

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-[#3B475C] bg-surface p-4 transition-colors hover:border-[#6E798B] hover:bg-[#293041] sm:gap-5"
    >
      <div className="aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-lg bg-[#141C2B]">
        {posterSrc && failedSrc !== posterSrc ? (
          <img
            src={posterSrc}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={() => setFailedSrc(posterSrc)}
            className="h-full w-full bg-[#141C2B] object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#A3ABBF]">
            <Film size={20} />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-base font-semibold text-[#F9FAFB] transition-colors group-hover:text-primary">
            {movie.title}
          </h2>
          {movie.isFavorite && (
            <Heart
              className="h-3.5 w-3.5 shrink-0 fill-current text-primary"
              aria-hidden="true"
            />
          )}
        </div>
        <p className="mt-0.5 truncate text-sm text-[#A3ABBF] tabular-nums">
          {movie.releaseYear || '—'} · {movie.genre || 'Unknown'}
          {movie.duration ? ` · ${movie.duration} min` : ''}
          {movie.director ? ` · Dir. ${movie.director}` : ''}
        </p>
      </div>

      <span
        className={`hidden shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold tracking-[0.4px] sm:inline-flex ${
          statusBadgeStyles[movie.status] || 'bg-surface text-[#A3ABBF]'
        }`}
      >
        {movie.status || 'PLANNED'}
      </span>

      {hasRating ? (
        <span className="inline-flex w-16 shrink-0 items-center justify-end gap-1 text-sm font-semibold text-rating tabular-nums">
          <Star className="h-4 w-4 fill-current" aria-hidden="true" />
          {Number(movie.rating)}/10
        </span>
      ) : (
        <span className="inline-flex w-16 shrink-0 items-center justify-end text-xs font-semibold text-[#A3ABBF] tabular-nums">
          {movie.duration ? `${movie.duration}m` : '—'}
        </span>
      )}
    </Link>
  )
}

export default AllMovies
