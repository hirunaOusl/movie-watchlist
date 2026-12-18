
import { NavLink, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import {
  Clapperboard,
  LayoutDashboard,
  Film,
  Bookmark,
  Eye,
  Heart,
  ChartNoAxesColumn,
  Search,
  Plus,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Movies', path: '/movies', icon: Film },
  { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
  { name: 'Watched', path: '/watched', icon: Eye },
  { name: 'Favorites', path: '/favorites', icon: Heart },
  { name: 'Statistics', path: '/statistics', icon: ChartNoAxesColumn },
]

function TopNavbar() {

  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const searchValue =
    location.pathname === '/movies'
      ? searchParams.get('search') || ''
      : ''

  const handleSearch = (e) => {
    const value = e.target.value

    if (location.pathname === '/movies') {
      const nextParams = new URLSearchParams(searchParams)

      if (value.trim()) {
        nextParams.set('search', value)
      } else {
        nextParams.delete('search')
      }

      setSearchParams(nextParams, { replace: true })
    } else {
      navigate(
        value.trim()
          ? `/movies?search=${encodeURIComponent(value)}`
          : '/movies'
      )
    }
  }
  return (
    <header className="sticky top-0 z-50 border-b border-outline bg-background">
      <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-6 px-6">

        {/* Brand */}
        <Link to="/dashboard" className="flex shrink-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Clapperboard size={23} className="text-white" />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Cine<span className="text-primary">Vault</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                  ? 'bg-surface text-white'
                  : 'text-text-muted hover:bg-surface hover:text-white'
                }`
              }
            >
              <Icon size={17} />
              {name}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-outline bg-surface px-3 py-2">
            <Search size={17} className="text-text-muted" />
            <input
              type="search"
              value={searchValue}
              onChange={handleSearch}
              placeholder="Search movies..."
              className="w-36 bg-transparent text-sm text-white outline-none placeholder:text-text-muted"
            />
          </label>

          <Link
            to="/movies/new"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <Plus size={18} />
            Add Movie
          </Link>
        </div>
      </div>
    </header>
  )
}

export default TopNavbar
