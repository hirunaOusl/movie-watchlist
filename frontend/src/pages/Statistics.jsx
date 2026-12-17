
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import {
  Clock3,
  Film,
  Tags,
  RefreshCw,
} from 'lucide-react'
import { getStatistics } from '../services/api'

const CHART_COLORS = [
  '#E50914',
  '#3B82F6',
  '#22C55E',
  '#FACC15',
  '#A855F7',
  '#06B6D4',
  '#F97316',
  '#EC4899',
]

function formatWatchTime(minutes) {
  const totalMinutes = Number(minutes) || 0
  const hours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  if (hours === 0) return `${remainingMinutes} min`
  if (remainingMinutes === 0) return `${hours}h`

  return `${hours}h ${remainingMinutes}m`
}

function formatMonth(month) {
  const date = new Date(`${month}-01T00:00:00`)

  if (Number.isNaN(date.getTime())) return month

  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit',
  })
}

function Statistics() {
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStatistics = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getStatistics()
      setStatistics(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load statistics. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStatistics()
  }, [])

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
          onClick={loadStatistics}
          className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white transition hover:bg-primary-hover"
        >
          Try Again
        </button>
      </div>
    )
  }

  const genreData = (statistics?.genreDistribution || []).map(
    (item) => ({
      name: item.genre,
      value: Number(item.count) || 0,
    })
  )

  const activityData = (statistics?.viewingActivity || []).map(
    (item) => ({
      month: formatMonth(item.month),
      movies: Number(item.count) || 0,
    })
  )

  const totalWatchTime = Number(statistics?.totalWatchTime) || 0

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">
          Statistics
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Explore your movie collection and viewing activity.
        </p>
      </div>

      {/* Total Watch Time */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-outline bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-muted">
              Total Watch Time
            </span>
            <Clock3 className="text-primary" size={22} />
          </div>

          <p className="mt-4 text-3xl font-bold">
            {formatWatchTime(totalWatchTime)}
          </p>

          <p className="mt-2 text-xs text-text-muted">
            Time spent watching completed movies
          </p>
        </div>

        <div className="rounded-xl border border-outline bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-muted">
              Movies Watched
            </span>
            <Film className="text-primary" size={22} />
          </div>

          <p className="mt-4 text-3xl font-bold">
            {statistics?.watchedCount ?? 0}
          </p>

          <p className="mt-2 text-xs text-text-muted">
            Completed movies in your collection
          </p>
        </div>
      </section>

      {/* Genre Distribution */}
      <section className="rounded-xl border border-outline bg-surface p-5 md:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Tags className="text-primary" size={21} />
          <div>
            <h2 className="text-lg font-bold">
              Genre Distribution
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Your collection grouped by movie genre.
            </p>
          </div>
        </div>

        {genreData.length > 0 ? (
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div className="h-[280px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genreData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={3}
                  >
                    {genreData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#243044',
                      border: '1px solid #3B475C',
                      borderRadius: '10px',
                      color: '#F9FAFB',
                    }}
                    formatter={(value) => [value, 'Movies']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              {genreData.map((genre, index) => (
                <div
                  key={genre.name}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    />
                    <span className="truncate text-sm text-text-muted">
                      {genre.name}
                    </span>
                  </div>

                  <span className="text-sm font-semibold">
                    {genre.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyMessage message="Add movies to see your genre distribution." />
        )}
      </section>

      {/* Viewing Activity */}
      <section className="rounded-xl border border-outline bg-surface p-5 md:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold">
            Viewing Activity
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Number of movies watched each month.
          </p>
        </div>

        {activityData.length > 0 ? (
          <div className="h-[320px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activityData}
                margin={{
                  top: 10,
                  right: 10,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  stroke="#3B475C"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={{ fill: '#A3ABBF', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#A3ABBF', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: '#243044',
                    border: '1px solid #3B475C',
                    borderRadius: '10px',
                    color: '#F9FAFB',
                  }}
                  formatter={(value) => [value, 'Movies Watched']}
                />

                <Bar
                  dataKey="movies"
                  name="Movies Watched"
                  fill="#E50914"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyMessage message="Your viewing activity will appear here after you watch movies." />
        )}
      </section>
    </div>
  )
}

function EmptyMessage({ message }) {
  return (
    <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-outline px-4 text-center text-sm text-text-muted">
      {message}
    </div>
  )
}

export default Statistics
