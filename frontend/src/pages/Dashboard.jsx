import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Clapperboard,
  Search,
  Plus,
  Film,
  CheckCircle2,
  Check,
  Bookmark,
  Star,
  ChevronRight,
  Play,
  Info,
  Heart,
  Pencil,
  RefreshCw,
} from 'lucide-react'
import api, { getMovies, getStatistics, getPosterUrl } from '../services/api'

const statusBadgeStyles = {
  PLANNED: 'bg-[#003061] text-[#D5E3FF]',
  WATCHING: 'bg-[#3C2F00] text-[#FFF0CA]',
  WATCHED: 'bg-[#0F2E1B] text-[#BBF7D0]',
}

function formatWatchTime(minutes) {
  const total = Number(minutes) || 0
  const hours = Math.floor(total / 60)
  const remainingMinutes = total % 60

  if (hours === 0) return `${remainingMinutes}m`
  return `${hours}h ${remainingMinutes}m`
}

function formatShortDate(dateValue) {
  if (!dateValue) return ''
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return ''

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function Dashboard() {
  const navigate = useNavigate()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [heroImgFailedSrc, setHeroImgFailedSrc] = useState(null)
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
    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const [movieData] = await Promise.all([
          getMovies(),
          getStatistics(),
        ])

        setMovies(Array.isArray(movieData) ? movieData : [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load dashboard data. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const handleQuickUpdate = async (movieId, updates, successToast) => {
    try {
      const response = await api.put(`/movies/${movieId}`, updates)
      const updated = response.data.data
      setMovies((prev) =>
        prev.map((item) => (item.id === movieId ? updated : item))
      )
      if (successToast) {
        showToast(successToast)
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Unable to update movie right now.'
      )
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-primary" size={30} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-text-muted">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover"
        >
          Try Again
        </button>
      </div>
    )
  }

  const plannedMovies = movies.filter((m) => m.status === 'PLANNED')
  const watchingMovies = movies.filter((m) => m.status === 'WATCHING')
  const watchedMovies = movies.filter((m) => m.status === 'WATCHED')

  const ratedMovies = movies.filter(
    (m) =>
      m.rating !== null &&
      m.rating !== undefined &&
      m.rating !== '' &&
      Number.isFinite(Number(m.rating))
  )

  const averageRating = ratedMovies.length
    ? (
        ratedMovies.reduce((sum, m) => sum + Number(m.rating), 0) /
        ratedMovies.length
      ).toFixed(1)
    : '0.0'

  const totalWatchTimeMinutes = watchedMovies.reduce(
    (sum, m) => sum + (Number(m.duration) || 0),
    0
  )

  const uniqueGenresCount = new Set(
    movies.map((m) => m.genre?.trim()).filter(Boolean)
  ).size

  const watchlistCount = watchingMovies.length + plannedMovies.length

  const recentlyAddedMovies = [...movies]
    .sort(
      (a, b) =>
        new Date(b.addedDate || 0).getTime() -
        new Date(a.addedDate || 0).getTime()
    )
    .slice(0, 6)

  const continueWatchingQueue = [...watchingMovies, ...plannedMovies].slice(
    0,
    4
  )

  const topRatedMovies = [...ratedMovies]
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 4)

  const upNextMovie = watchingMovies[0] || plannedMovies[0] || null
  const upNextPosterSrc = getPosterUrl(upNextMovie?.posterUrl)
  const showHeroPoster =
    Boolean(upNextPosterSrc) && heroImgFailedSrc !== upNextPosterSrc

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
      {/* Mobile Header */}
      <div className="flex items-center justify-between md:hidden">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="rounded-xl bg-primary p-2">
            <Clapperboard size={20} className="text-white" />
          </div>
          <span className="text-lg font-semibold text-[#F9FAFB]">
            CineVault
          </span>
        </Link>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            navigate(`/movies?search=${encodeURIComponent(search)}`)
          }}
          className="flex items-center gap-2 rounded-full border border-[#3B475C] bg-[#141C2B] px-3.5 py-2"
        >
          <Search size={16} className="text-[#A3ABBF]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search..."
            className="w-24 bg-transparent text-sm text-[#F9FAFB] outline-none placeholder:text-[#A3ABBF]"
          />
        </form>
      </div>

      {/* Immersive "Up Next" Hero Banner */}
      <section
        aria-label="Up next movie"
        className={`relative flex overflow-hidden rounded-2xl border border-[#3B475C] bg-[#141C2B] ${
          upNextMovie
            ? 'min-h-[220px] items-end lg:min-h-[250px]'
            : 'min-h-[180px] items-center'
        }`}
      >
        {showHeroPoster && (
          <img
            src={upNextPosterSrc}
            alt={`${upNextMovie.title} atmospheric backdrop`}
            onError={() => setHeroImgFailedSrc(upNextPosterSrc)}
            className="absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-40 blur-sm"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />

        <div className="relative z-10 grid w-full grid-cols-1 items-center gap-6 p-5 lg:grid-cols-12 lg:px-8 lg:py-6">
          {upNextMovie ? (
            <>
              <div className="flex max-w-2xl flex-col gap-3 lg:col-span-9">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-[0.4px] ${
                      statusBadgeStyles[upNextMovie.status] ||
                      'bg-surface text-[#A3ABBF]'
                    }`}
                  >
                    {upNextMovie.status}
                  </span>
                  <span className="text-xs font-semibold tracking-[0.25px] text-[#A3ABBF]">
                    Up next in your queue
                  </span>
                </div>

                <h1 className="text-balance text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.5px]">
                  {upNextMovie.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#A3ABBF] tabular-nums">
                  {upNextMovie.releaseYear && (
                    <span>{upNextMovie.releaseYear}</span>
                  )}
                  {upNextMovie.genre && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{upNextMovie.genre}</span>
                    </>
                  )}
                  {upNextMovie.duration && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{upNextMovie.duration} min</span>
                    </>
                  )}
                  {upNextMovie.director && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Dir. {upNextMovie.director}</span>
                    </>
                  )}
                </div>

                {upNextMovie.description && (
                  <p className="line-clamp-3 text-pretty text-base leading-6 text-[#F9FAFB]">
                    {upNextMovie.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {upNextMovie.status === 'PLANNED' ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickUpdate(
                          upNextMovie.id,
                          { status: 'WATCHING' },
                          `${upNextMovie.title} marked as Watching`
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-[#F9FAFB] transition-colors duration-150 hover:bg-primary-hover"
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Start watching</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickUpdate(
                          upNextMovie.id,
                          {
                            status: 'WATCHED',
                            watchedDate: new Date().toISOString().slice(0, 10),
                          },
                          `${upNextMovie.title} marked as Watched`
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-[#F9FAFB] transition-colors duration-150 hover:bg-primary-hover"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Mark watched</span>
                    </button>
                  )}

                  <Link
                    to={`/movies/${upNextMovie.id}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#6E798B] bg-surface/90 px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] backdrop-blur-md transition-colors duration-150 hover:bg-[#3B475C]"
                  >
                    <Info className="h-4 w-4" aria-hidden="true" />
                    <span>Movie details</span>
                  </Link>
                </div>
              </div>

              <div className="hidden justify-end lg:col-span-3 lg:flex">
                <div className="aspect-[2/3] w-36 overflow-hidden rounded-xl border border-[#3B475C] bg-surface shadow-2xl">
                  {showHeroPoster ? (
                    <img
                      src={upNextPosterSrc}
                      alt={`${upNextMovie.title} poster`}
                      onError={() => setHeroImgFailedSrc(upNextPosterSrc)}
                      className="h-full w-full bg-surface object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A3ABBF]">
                      <Film size={36} />
                      <span className="px-2 text-center text-xs">
                        No Poster
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex max-w-xl flex-col gap-3 lg:col-span-9">
              <span className="text-xs font-semibold tracking-[0.25px] text-[#A3ABBF]">
                Up next in your queue
              </span>
              <h1 className="text-2xl font-bold text-[#F9FAFB] lg:text-4xl">
                Nothing queued up yet
              </h1>
              <p className="text-sm text-[#A3ABBF] lg:text-base">
                Add a movie to your watchlist to feature it right here.
              </p>
              <div className="pt-2">
                <Link
                  to="/movies/new"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-[#F9FAFB] transition-colors hover:bg-primary-hover"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add movie</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4 Glass-Style Stat Cards */}
      <section
        aria-label="Collection summary"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <article className="flex flex-col gap-1 rounded-xl border border-[#3B475C] bg-surface px-4 py-3.5 shadow-sm transition-colors hover:border-[#6E798B] lg:px-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold tracking-[0.25px] text-[#CBD5E1]">
              Total movies
            </h2>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3B475C]/50 text-[#F9FAFB]">
              <Film className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="text-2xl leading-7 font-bold tracking-[-0.25px] text-[#F9FAFB] tabular-nums lg:text-[26px] lg:leading-8">
            {movies.length}
          </p>
          <p className="truncate text-xs text-[#A3ABBF]">
            {uniqueGenresCount}{' '}
            {uniqueGenresCount === 1 ? 'genre' : 'genres'} cataloged
          </p>
        </article>

        <article className="flex flex-col gap-1 rounded-xl border border-[#3B475C] bg-surface px-4 py-3.5 shadow-sm transition-colors hover:border-[#6E798B] lg:px-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold tracking-[0.25px] text-[#CBD5E1]">
              Watched
            </h2>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F2E1B] text-status-watched">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="text-2xl leading-7 font-bold tracking-[-0.25px] text-[#F9FAFB] tabular-nums lg:text-[26px] lg:leading-8">
            {watchedMovies.length}
          </p>
          <p className="truncate text-xs text-[#A3ABBF] tabular-nums">
            {formatWatchTime(totalWatchTimeMinutes)} total watch time
          </p>
        </article>

        <article className="flex flex-col gap-1 rounded-xl border border-[#3B475C] bg-surface px-4 py-3.5 shadow-sm transition-colors hover:border-[#6E798B] lg:px-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold tracking-[0.25px] text-[#CBD5E1]">
              Watchlist
            </h2>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#003061] text-status-planned">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="text-2xl leading-7 font-bold tracking-[-0.25px] text-[#F9FAFB] tabular-nums lg:text-[26px] lg:leading-8">
            {watchlistCount}
          </p>
          <p className="truncate text-xs text-[#A3ABBF] tabular-nums">
            {watchingMovies.length} watching · {plannedMovies.length} planned
          </p>
        </article>

        <article className="flex flex-col gap-1 rounded-xl border border-[#3B475C] bg-surface px-4 py-3.5 shadow-sm transition-colors hover:border-[#6E798B] lg:px-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold tracking-[0.25px] text-[#CBD5E1]">
              Average rating
            </h2>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3C2F00] text-rating">
              <Star className="h-4 w-4 fill-current" aria-hidden="true" />
            </span>
          </header>
          <p className="text-2xl leading-7 font-bold tracking-[-0.25px] text-[#F9FAFB] tabular-nums lg:text-[26px] lg:leading-8">
            {averageRating}
            <span className="ml-0.5 text-sm font-medium text-[#A3ABBF]">
              /10
            </span>
          </p>
          <p className="truncate text-xs text-[#A3ABBF] tabular-nums">
            Across {ratedMovies.length}{' '}
            {ratedMovies.length === 1 ? 'reviewed film' : 'reviewed films'}
          </p>
        </article>
      </section>

      {/* Shelf 1: Recently Added */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-[#F9FAFB]">
            Recently added
          </h2>
          <Link
            to="/movies"
            className="inline-flex min-h-[44px] items-center gap-1 px-3 text-sm font-semibold text-[#A3ABBF] transition-colors hover:text-[#F9FAFB]"
          >
            <span>View all {movies.length}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {recentlyAddedMovies.length > 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-2">
            {recentlyAddedMovies.map((movie) => (
              <RecentlyAddedCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={() =>
                  handleQuickUpdate(
                    movie.id,
                    { isFavorite: !movie.isFavorite },
                    movie.isFavorite
                      ? `Removed "${movie.title}" from favorites`
                      : `Added "${movie.title}" to favorites`
                  )
                }
                onMarkWatched={() =>
                  handleQuickUpdate(
                    movie.id,
                    {
                      status: 'WATCHED',
                      watchedDate:
                        movie.watchedDate ||
                        new Date().toISOString().slice(0, 10),
                    },
                    `"${movie.title}" marked as Watched`
                  )
                }
                onEdit={() => navigate(`/movies/${movie.id}/edit`)}
              />
            ))}
          </div>
        ) : (
          <EmptyMessage message="No movies added yet." />
        )}
      </section>

      {/* Shelf 2: Continue Watching & Top Rated By You */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Continue Watching */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-[#F9FAFB]">
              Continue watching
            </h2>
            <Link
              to="/watchlist"
              className="inline-flex min-h-[44px] items-center gap-1 px-3 text-sm font-semibold text-[#A3ABBF] transition-colors hover:text-[#F9FAFB]"
            >
              <span>Watchlist</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            {continueWatchingQueue.length > 0 ? (
              continueWatchingQueue.map((movie) => (
                <article
                  key={movie.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#3B475C] bg-surface p-4 transition-colors duration-150 hover:bg-[#293041] sm:flex-nowrap sm:gap-4"
                >
                  <Link
                    to={`/movies/${movie.id}`}
                    className="shrink-0"
                    aria-label={movie.title}
                  >
                    <MovieThumbnail movie={movie} />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/movies/${movie.id}`}
                        className="truncate text-base font-semibold text-[#F9FAFB] hover:text-primary"
                      >
                        {movie.title}
                      </Link>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-[0.4px] ${
                          statusBadgeStyles[movie.status] ||
                          'bg-surface text-[#A3ABBF]'
                        }`}
                      >
                        {movie.status}
                      </span>
                    </div>
                    <p className="truncate text-sm text-[#A3ABBF] tabular-nums">
                      {movie.releaseYear} · {movie.genre}
                      {movie.duration ? ` · ${movie.duration} min` : ''}
                    </p>
                  </div>

                  {movie.status === 'WATCHING' ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickUpdate(
                          movie.id,
                          {
                            status: 'WATCHED',
                            watchedDate: new Date()
                              .toISOString()
                              .slice(0, 10),
                          },
                          `"${movie.title}" marked as Watched`
                        )
                      }
                      className="inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3B475C] px-4 py-2 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] transition-colors duration-150 hover:bg-primary hover:text-[#F9FAFB] sm:min-h-[44px] sm:w-auto"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Mark watched</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickUpdate(
                          movie.id,
                          { status: 'WATCHING' },
                          `Started watching "${movie.title}"`
                        )
                      }
                      className="inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3B475C] px-4 py-2 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] transition-colors duration-150 hover:bg-primary hover:text-[#F9FAFB] sm:min-h-[44px] sm:w-auto"
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Start</span>
                    </button>
                  )}
                </article>
              ))
            ) : (
              <EmptyMessage message="No movies currently queued in your watchlist." />
            )}
          </div>
        </div>

        {/* Top Rated by You */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-[#F9FAFB]">
              Top rated by you
            </h2>
            <Link
              to="/watched"
              className="inline-flex min-h-[44px] items-center gap-1 px-3 text-sm font-semibold text-[#A3ABBF] transition-colors hover:text-[#F9FAFB]"
            >
              <span>All watched</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            {topRatedMovies.length > 0 ? (
              topRatedMovies.map((movie) => {
                const watchedLabel = formatShortDate(movie.watchedDate)
                return (
                  <Link
                    key={movie.id}
                    to={`/movies/${movie.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-[#3B475C] bg-surface p-4 transition-colors duration-150 hover:bg-[#293041]"
                  >
                    <MovieThumbnail movie={movie} />

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <h3 className="truncate text-base font-semibold text-[#F9FAFB]">
                        {movie.title}
                      </h3>
                      <p className="truncate text-sm text-[#A3ABBF]">
                        {watchedLabel
                          ? `Watched ${watchedLabel}`
                          : movie.releaseYear}{' '}
                        · {movie.genre}
                      </p>
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#141C2B] px-3 py-1.5 text-sm font-semibold text-rating tabular-nums">
                      <Star
                        className="h-4 w-4 fill-current"
                        aria-hidden="true"
                      />
                      <span>{Number(movie.rating)}/10</span>
                    </div>
                  </Link>
                )
              })
            ) : (
              <EmptyMessage message="No rated movies yet." />
            )}
          </div>
        </div>
      </section>

      {/* Mobile Add Movie Button */}
      <Link
        to="/movies/new"
        aria-label="Add Movie"
        className="fixed right-5 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-black/30 hover:bg-primary-hover md:hidden"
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

function RecentlyAddedCard({
  movie,
  onToggleFavorite,
  onMarkWatched,
  onEdit,
}) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)
  const hasRating =
    movie.rating !== null && movie.rating !== undefined && movie.rating !== ''

  return (
    <article className="group flex w-56 shrink-0 flex-col overflow-hidden rounded-2xl border border-[#3B475C] bg-surface transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-[2/3] overflow-hidden bg-[#141C2B]">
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
              className="h-full w-full bg-[#141C2B] object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A3ABBF]">
              <Film size={36} />
              <span className="px-2 text-center text-xs">No Poster</span>
            </div>
          )}
        </Link>

        <span
          className={`pointer-events-none absolute top-3 left-3 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-[0.4px] ${
            statusBadgeStyles[movie.status] || 'bg-surface text-[#A3ABBF]'
          }`}
        >
          {movie.status}
        </span>

        <div className="pointer-events-none absolute inset-0 flex items-end justify-center gap-2 bg-background/75 p-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <button
            type="button"
            aria-label="Toggle favorite"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onToggleFavorite()
            }}
            className={`pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#6E798B] bg-surface transition-colors hover:bg-[#3B475C] ${
              movie.isFavorite ? 'text-primary' : 'text-[#F9FAFB]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`}
            />
          </button>

          <button
            type="button"
            aria-label="Mark watched"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onMarkWatched()
            }}
            className={`pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#6E798B] bg-surface transition-colors hover:bg-[#3B475C] ${
              movie.status === 'WATCHED'
                ? 'text-status-watched'
                : 'text-[#F9FAFB]'
            }`}
          >
            <Check className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Edit movie"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onEdit()
            }}
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#6E798B] bg-surface text-[#F9FAFB] transition-colors hover:bg-[#3B475C]"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Link
        to={`/movies/${movie.id}`}
        className="flex flex-col gap-1.5 p-4"
      >
        <h3 className="truncate text-base font-semibold text-[#F9FAFB] group-hover:text-primary">
          {movie.title}
        </h3>
        <div className="flex items-center justify-between gap-2 text-[#A3ABBF]">
          <span className="truncate text-sm tabular-nums">
            {movie.releaseYear} · {movie.genre}
          </span>
          {hasRating ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rating tabular-nums">
              <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{Number(movie.rating)}</span>
            </span>
          ) : (
            <span className="shrink-0 text-xs font-semibold text-[#A3ABBF] tabular-nums">
              {movie.duration ? `${movie.duration} min` : '--'}
            </span>
          )}
        </div>
      </Link>
    </article>
  )
}

function MovieThumbnail({ movie }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)

  return (
    <div className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-lg bg-[#141C2B]">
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
  )
}

function EmptyMessage({ message }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#3B475C] px-4 py-8 text-center text-sm text-[#A3ABBF]">
      {message}
    </div>
  )
}

export default Dashboard
