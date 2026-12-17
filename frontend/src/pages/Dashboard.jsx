
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Clapperboard,
  Search,
  Plus,
  Film,
  Eye,
  Bookmark,
  Star,
  Clock3,
  ArrowRight,
  Play,
  RefreshCw,
} from 'lucide-react'
import { getMovies, getStatistics, getPosterUrl } from '../services/api'

function Dashboard() {
  const [movies, setMovies] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const [movieData, statsData] = await Promise.all([
          getMovies(),
          getStatistics(),
        ])

        setMovies(movieData)
        setStatistics(statsData)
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

  const plannedMovies = movies.filter(
    (movie) => movie.status === 'PLANNED'
  )

  const watchingMovies = movies.filter(
    (movie) => movie.status === 'WATCHING'
  )

  const topRatedMovies = [...movies]
    .filter((movie) => movie.rating !== null && movie.rating !== undefined && movie.rating !== '')
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 5)

  const watchlistCount = plannedMovies.length + watchingMovies.length

  const formatWatchTime = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    if (hours === 0) return `${remainingMinutes} min`
    return `${hours}h ${remainingMinutes}m`
  }

  const formatDate = (date) => {
    if (!date) return 'Recently added'

    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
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
          className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover"
        >
          Try Again
        </button>
      </div>
    )
  }

  const upNextMovie = plannedMovies[0]
  const upNextPosterSrc = getPosterUrl(upNextMovie?.posterUrl)

  return (
    <div className="space-y-8">

      {/* Mobile Header */}
      <div className="flex items-center justify-between md:hidden">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="rounded-lg bg-primary p-2">
            <Clapperboard size={21} className="text-white" />
          </div>
          <span className="text-xl font-bold">
            Cine<span className="text-primary">Vault</span>
          </span>
        </Link>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            window.location.href = `/movies?search=${encodeURIComponent(search)}`
          }}
          className="flex items-center gap-2 rounded-lg border border-outline bg-surface px-3 py-2"
        >
          <Search size={17} className="text-text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search"
            className="w-20 bg-transparent text-sm outline-none placeholder:text-text-muted"
          />
        </form>
      </div>

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-text-muted">
            Your personal movie collection at a glance.
          </p>
        </div>

        <Link
          to="/movies/new"
          className="hidden items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover md:flex"
        >
          <Plus size={18} />
          Add Movie
        </Link>
      </div>

      {/* Up Next */}
      <section className="relative overflow-hidden rounded-2xl border border-outline bg-surface">
        {upNextPosterSrc && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: `url("${upNextPosterSrc}")` }}
          />
        )}

        <div className="relative flex min-h-[230px] items-center p-6 md:min-h-[270px] md:p-10">
          <div className="max-w-xl">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary">
              <Play size={16} />
              Up Next
            </div>

            {upNextMovie ? (
              <>
                <h2 className="text-3xl font-bold md:text-4xl">
                  {upNextMovie.title}
                </h2>
                <p className="mt-3 text-sm text-text-muted">
                  {upNextMovie.releaseYear} · {upNextMovie.genre} ·{' '}
                  {upNextMovie.duration} min
                </p>
                <Link
                  to={`/movies/${upNextMovie.id}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  View Movie
                  <ArrowRight size={17} />
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold">
                  Nothing queued up yet
                </h2>
                <p className="mt-2 text-sm text-text-muted">
                  Add a movie to your watchlist to see it here.
                </p>
                <Link
                  to="/movies/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  <Plus size={17} />
                  Add Movie
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Film}
          label="Total Movies"
          value={statistics?.totalMovies ?? 0}
          description="In your collection"
        />

        <StatCard
          icon={Eye}
          label="Watched"
          value={statistics?.watchedCount ?? 0}
          description="Movies completed"
        />

        <StatCard
          icon={Bookmark}
          label="Watchlist"
          value={watchlistCount}
          description={`${plannedMovies.length} planned · ${watchingMovies.length} watching`}
        />

        <StatCard
          icon={Star}
          label="Average Rating"
          value={Number(statistics?.averageRating ?? 0).toFixed(1)}
          description="Your personal ratings"
          accent
        />
      </section>

      {/* Recently Added */}
      <section>
        <SectionHeading
          title="Recently Added"
          link="/movies"
          linkText="View all"
        />

        {statistics?.recentlyAdded?.length > 0 ? (
          <div className="mt-5 flex gap-4 overflow-x-auto pb-3">
            {statistics.recentlyAdded.map((movie) => (
              <MoviePoster
                key={movie.id}
                movie={movie}
                formatDate={formatDate}
              />
            ))}
          </div>
        ) : (
          <EmptyMessage message="No movies added yet." />
        )}
      </section>

      {/* Continue Watching and Top Rated */}
      <section className="grid gap-8 lg:grid-cols-2">

        {/* Continue Watching */}
        <div>
          <SectionHeading
            title="Continue Watching"
            link="/watchlist"
            linkText="View watchlist"
          />

          <div className="mt-5 space-y-3">
            {watchingMovies.length > 0 ? (
              watchingMovies.slice(0, 4).map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  className="flex items-center gap-4 rounded-xl border border-outline bg-surface p-3 transition hover:border-primary"
                >
                  <MovieThumbnail movie={movie} />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{movie.title}</h3>
                    <p className="mt-1 text-xs text-text-muted">
                      {movie.releaseYear} · {movie.genre}
                    </p>
                  </div>

                  <Play size={18} className="shrink-0 text-primary" />
                </Link>
              ))
            ) : (
              <EmptyMessage message="No movies currently being watched." />
            )}
          </div>
        </div>

        {/* Top Rated */}
        <div>
          <SectionHeading
            title="Top Rated by You"
            link="/watched"
            linkText="View watched"
          />

          <div className="mt-5 space-y-3">
            {topRatedMovies.length > 0 ? (
              topRatedMovies.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  className="flex items-center gap-4 rounded-xl border border-outline bg-surface p-3 transition hover:border-primary"
                >
                  <MovieThumbnail movie={movie} />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{movie.title}</h3>
                    <p className="mt-1 text-xs text-text-muted">
                      {movie.releaseYear} · {movie.genre}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 font-semibold text-rating">
                    <Star size={16} fill="currentColor" />
                    {Number(movie.rating).toFixed(1)}
                  </div>
                </Link>
              ))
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
        className="fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg hover:bg-primary-hover md:hidden"
      >
        <Plus size={26} />
      </Link>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, description, accent }) {
  return (
    <div className="rounded-xl border border-outline bg-surface p-4 md:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-text-muted md:text-sm">
          {label}
        </span>
        <Icon
          size={20}
          className={accent ? 'text-rating' : 'text-primary'}
        />
      </div>

      <p className="mt-3 text-2xl font-bold md:text-3xl">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{description}</p>
    </div>
  )
}

function SectionHeading({ title, link, linkText }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold md:text-xl">{title}</h2>
      <Link
        to={link}
        className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline md:text-sm"
      >
        {linkText}
        <ArrowRight size={15} />
      </Link>
    </div>
  )
}

function MoviePoster({ movie, formatDate }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="w-36 shrink-0 md:w-40"
    >
      <div className="aspect-[2/3] overflow-hidden rounded-xl bg-surface">
        {posterSrc && failedSrc !== posterSrc ? (
          <img
            src={posterSrc}
            alt={movie.title}
            loading="lazy"
            onError={() => setFailedSrc(posterSrc)}
            className="h-full w-full bg-surface object-cover transition duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-text-muted">
            <Film size={32} />
            <span className="px-2 text-center text-xs">No Poster</span>
          </div>
        )}
      </div>

      <h3 className="mt-2 truncate text-sm font-semibold">{movie.title}</h3>
      <p className="mt-1 text-xs text-text-muted">
        {formatDate(movie.addedDate)}
      </p>
    </Link>
  )
}

function MovieThumbnail({ movie }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const posterSrc = getPosterUrl(movie.posterUrl)

  return (
    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-background">
      {posterSrc && failedSrc !== posterSrc ? (
        <img
          src={posterSrc}
          alt={movie.title}
          loading="lazy"
          onError={() => setFailedSrc(posterSrc)}
          className="h-full w-full bg-background object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-text-muted">
          <Film size={20} />
        </div>
      )}
    </div>
  )
}

function EmptyMessage({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-outline px-4 py-8 text-center text-sm text-text-muted">
      {message}
    </div>
  )
}

export default Dashboard
