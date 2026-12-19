import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  LabelList,
} from 'recharts'
import { Clock, RefreshCw } from 'lucide-react'
import { getMovies, getStatistics } from '../services/api'

const GENRE_COLORS = [
  '#E50914',
  '#3F91F8',
  '#FACC15',
  '#22C55E',
  '#A855F7',
  '#06B6D4',
  '#F97316',
  '#EC4899',
]

function formatWatchTime(minutes) {
  const totalMinutes = Number(minutes) || 0
  const hours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  return `${hours}h ${remainingMinutes}m`
}

function formatUpdatedDate(movies) {
  let latestTimestamp = 0

  movies.forEach((movie) => {
    const candidate = new Date(
      movie.watchedDate || movie.addedDate || 0
    ).getTime()
    if (!Number.isNaN(candidate) && candidate > latestTimestamp) {
      latestTimestamp = candidate
    }
  })

  const dateToFormat =
    latestTimestamp > 0 ? new Date(latestTimestamp) : new Date()

  return dateToFormat.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function buildLastSixMonths(viewingActivity = []) {
  const activityMap = new Map()
  let latestActivityDate = null

  viewingActivity.forEach((entry) => {
    if (!entry?.month) return
    const count = Number(entry.count) || 0
    activityMap.set(entry.month, count)

    const parsed = new Date(`${entry.month}-01T00:00:00`)
    if (!Number.isNaN(parsed.getTime())) {
      if (!latestActivityDate || parsed > latestActivityDate) {
        latestActivityDate = parsed
      }
    }
  })

  const now = new Date()
  const anchor =
    latestActivityDate && latestActivityDate > now ? latestActivityDate : now

  const months = []
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() - offset, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    months.push({
      key,
      label,
      count: activityMap.get(key) || 0,
      isCurrent: offset === 0,
    })
  }

  return months
}

function Statistics() {
  const [statistics, setStatistics] = useState(null)
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true)
        setError('')

        const [statsData, moviesData] = await Promise.all([
          getStatistics(),
          getMovies(),
        ])

        setStatistics(statsData)
        setMovies(Array.isArray(moviesData) ? moviesData : [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load statistics. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStatistics()
  }, [reloadKey])

  const totalMovies = statistics?.totalMovies ?? movies.length
  const watchedCount = statistics?.watchedCount ?? 0
  const totalWatchTime = Number(statistics?.totalWatchTime) || 0
  const averageRating = Number(statistics?.averageRating || 0).toFixed(1)
  const avgRuntime =
    watchedCount > 0 ? Math.round(totalWatchTime / watchedCount) : 0

  const genreSegments = useMemo(() => {
    const raw = [...(statistics?.genreDistribution || [])]
      .map((item) => ({
        genre: item.genre || 'Unknown',
        count: Number(item.count) || 0,
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)

    const totalCount = raw.reduce((sum, item) => sum + item.count, 0)
    if (totalCount === 0) return []

    return raw.map((item, idx) => ({
      ...item,
      percentage: Math.round((item.count / totalCount) * 100),
      color: GENRE_COLORS[idx % GENRE_COLORS.length],
    }))
  }, [statistics])

  const monthlyActivity = useMemo(
    () => buildLastSixMonths(statistics?.viewingActivity || []),
    [statistics]
  )

  const { ratedCount, ratingBuckets } = useMemo(() => {
    const rated = movies.filter(
      (m) =>
        m.rating !== null &&
        m.rating !== undefined &&
        m.rating !== '' &&
        Number.isFinite(Number(m.rating))
    )

    const counts = {
      top: 0,
      good: 0,
      mid: 0,
      low: 0,
    }

    rated.forEach((m) => {
      const score = Number(m.rating)
      if (score >= 9) counts.top += 1
      else if (score >= 7) counts.good += 1
      else if (score >= 5) counts.mid += 1
      else if (score >= 1) counts.low += 1
    })

    const total = rated.length

    const toWidth = (count) => {
      if (total === 0 || count === 0) return 0
      return Math.max(Math.round((count / total) * 100), 6)
    }

    return {
      ratedCount: total,
      ratingBuckets: [
        {
          label: '9–10',
          count: counts.top,
          widthPercent: toWidth(counts.top),
          labelClass: 'text-rating',
          barClass: 'bg-rating',
        },
        {
          label: '7–8',
          count: counts.good,
          widthPercent: toWidth(counts.good),
          labelClass: 'text-rating',
          barClass: 'bg-rating',
        },
        {
          label: '5–6',
          count: counts.mid,
          widthPercent: toWidth(counts.mid),
          labelClass: 'text-[#A3ABBF]',
          barClass: 'bg-status-planned',
        },
        {
          label: '1–4',
          count: counts.low,
          widthPercent: toWidth(counts.low),
          labelClass: 'text-[#A3ABBF]',
          barClass: 'bg-[#F87171]',
        },
      ],
    }
  }, [movies])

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
        <p className="text-[#A3ABBF]">{error}</p>
        <button
          onClick={() => setReloadKey((k) => k + 1)}
          className="rounded-xl bg-primary px-5 py-2.5 font-semibold text-white transition hover:bg-primary-hover"
        >
          Try Again
        </button>
      </div>
    )
  }

  const updatedLabel = formatUpdatedDate(movies)
  const pieChartData =
    genreSegments.length > 0
      ? genreSegments
      : [{ genre: 'No movies', count: 1, color: '#3B475C' }]

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] sm:text-[32px] sm:leading-[40px]">
            Viewing statistics
          </h1>
          <p className="mt-1 text-sm text-[#A3ABBF]">
            Insights calculated from GET /api/statistics across your{' '}
            {totalMovies} logged {totalMovies === 1 ? 'film' : 'films'}.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[#3B475C] bg-surface px-4 py-2 text-xs font-semibold tracking-[0.25px] text-[#F9FAFB] tabular-nums">
          Updated {updatedLabel}
        </span>
      </div>

      {/* Top Row: Big Total Watch Time + Genre Donut Chart */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Total Watch Time Hero Card */}
        <article className="flex flex-col justify-between gap-6 rounded-2xl border border-[#3B475C] bg-surface p-6 lg:col-span-5 lg:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Total watch time
            </h2>
            <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>

          <div>
            <p className="text-[36px] leading-[44px] font-bold tracking-[-0.5px] text-[#F9FAFB] tabular-nums lg:text-[44px] lg:leading-[52px]">
              {formatWatchTime(totalWatchTime)}
            </p>
            <p className="mt-2 text-base text-[#A3ABBF] tabular-nums">
              {totalWatchTime.toLocaleString()} minutes across {watchedCount}{' '}
              watched {watchedCount === 1 ? 'movie' : 'movies'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[#3B475C] pt-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.25px] text-[#A3ABBF]">
                Avg runtime
              </p>
              <p className="mt-1 text-xl leading-7 font-semibold text-[#F9FAFB] tabular-nums">
                {avgRuntime} min
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.25px] text-[#A3ABBF]">
                Average rating
              </p>
              <p className="mt-1 text-xl leading-7 font-semibold text-rating tabular-nums">
                {averageRating} / 10
              </p>
            </div>
          </div>
        </article>

        {/* Genre Distribution Donut Chart (Recharts) */}
        <article className="flex flex-col gap-6 rounded-2xl border border-[#3B475C] bg-surface p-6 lg:col-span-7 lg:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Genre distribution
            </h2>
            <span className="text-sm text-[#A3ABBF] tabular-nums">
              {totalMovies} {totalMovies === 1 ? 'title' : 'titles'}
            </span>
          </div>

          <div className="flex flex-col items-center gap-8 sm:flex-row lg:gap-10">
            {/* Recharts Donut */}
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="count"
                    nameKey="genre"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={76}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    {pieChartData.map((entry) => (
                      <Cell key={entry.genre} fill={entry.color} />
                    ))}
                  </Pie>
                  {genreSegments.length > 0 && (
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#141C2B',
                        border: '1px solid #3B475C',
                        borderRadius: '12px',
                        color: '#F9FAFB',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: '#F9FAFB' }}
                      formatter={(value, name) => [`${value} movies`, name]}
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl leading-8 font-semibold text-[#F9FAFB] tabular-nums">
                  {totalMovies}
                </span>
                <span className="text-xs font-semibold tracking-[0.4px] text-[#A3ABBF]">
                  MOVIES
                </span>
              </div>
            </div>

            {/* Legend */}
            {genreSegments.length > 0 ? (
              <div className="grid w-full flex-1 grid-cols-1 gap-3.5 sm:grid-cols-2">
                {genreSegments.map((seg) => (
                  <div
                    key={seg.genre}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#141C2B] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate text-xs font-semibold tracking-[0.25px] text-[#F9FAFB]">
                        {seg.genre}
                      </span>
                    </div>
                    <span className="shrink-0 text-sm text-[#A3ABBF] tabular-nums">
                      {seg.percentage}% ({seg.count})
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-full flex-1 rounded-xl border border-dashed border-[#3B475C] px-4 py-8 text-center text-sm text-[#A3ABBF]">
                Add movies to see your genre breakdown.
              </div>
            )}
          </div>
        </article>
      </section>

      {/* Bottom Row: Monthly Activity Bar Chart + Rating Distribution */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Viewing Activity (Recharts) */}
        <article className="flex flex-col gap-6 rounded-2xl border border-[#3B475C] bg-surface p-6 lg:col-span-7 lg:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Monthly viewing activity
            </h2>
            <span className="text-sm text-[#A3ABBF] tabular-nums">
              Last 6 months
            </span>
          </div>

          <div className="h-52 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyActivity}
                margin={{ top: 24, right: 8, left: 8, bottom: 0 }}
              >
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#A3ABBF', fontSize: 12, fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(59, 71, 92, 0.25)', radius: 8 }}
                  contentStyle={{
                    backgroundColor: '#141C2B',
                    border: '1px solid #3B475C',
                    borderRadius: '12px',
                    color: '#F9FAFB',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#F9FAFB' }}
                  formatter={(value) => [value, 'Movies Watched']}
                />
                <Bar
                  dataKey="count"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={44}
                  minPointSize={6}
                >
                  {monthlyActivity.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={
                        entry.count === 0
                          ? '#3B475C'
                          : entry.isCurrent
                            ? '#FACC15'
                            : '#E50914'
                      }
                    />
                  ))}
                  <LabelList
                    dataKey="count"
                    position="top"
                    fill="#F9FAFB"
                    fontSize={12}
                    fontWeight={600}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Rating Distribution */}
        <article className="flex flex-col gap-5 rounded-2xl border border-[#3B475C] bg-surface p-6 lg:col-span-5 lg:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Rating distribution
            </h2>
            <span className="text-sm text-[#A3ABBF] tabular-nums">
              {ratedCount} rated
            </span>
          </div>

          <div className="flex flex-col gap-3.5">
            {ratingBuckets.map((bucket) => (
              <div key={bucket.label} className="flex items-center gap-3">
                <span
                  className={`w-10 text-xs font-semibold tracking-[0.25px] tabular-nums ${bucket.labelClass}`}
                >
                  {bucket.label}
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#141C2B]">
                  <div
                    style={{ width: `${bucket.widthPercent}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${bucket.barClass}`}
                  />
                </div>
                <span className="w-8 text-right text-sm text-[#A3ABBF] tabular-nums">
                  {bucket.count}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}

export default Statistics
