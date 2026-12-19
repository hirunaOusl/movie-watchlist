
import { NavLink } from 'react-router-dom'
import {
  House,
  Film,
  Bookmark,
  Eye,
  Heart,
  ChartNoAxesColumn,
} from 'lucide-react'

const navigation = [
  { name: 'Home', path: '/dashboard', icon: House },
  { name: 'Movies', path: '/movies', icon: Film },
  { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
  { name: 'Watched', path: '/watched', icon: Eye },
  { name: 'Favorites', path: '/favorites', icon: Heart },
  { name: 'Stats', path: '/statistics', icon: ChartNoAxesColumn },
]

function MobileBottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-outline bg-background/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto grid max-w-2xl grid-cols-6 px-1 py-2">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center gap-1 px-1 py-1.5 text-[10px] font-medium transition-colors sm:text-xs ${isActive
                ? 'text-primary'
                : 'text-text-muted hover:text-white'
              }`
            }
          >
            <Icon size={20} className="shrink-0" />
            <span className="max-w-full truncate">{name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default MobileBottomNav
