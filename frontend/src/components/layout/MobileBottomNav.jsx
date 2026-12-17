
import { NavLink } from 'react-router-dom'
import {
  House,
  Film,
  Bookmark,
  ChartNoAxesColumn,
} from 'lucide-react'

const navigation = [
  { name: 'Home', path: '/dashboard', icon: House },
  { name: 'Movies', path: '/movies', icon: Film },
  { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
  { name: 'Stats', path: '/statistics', icon: ChartNoAxesColumn },
]

function MobileBottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-outline bg-background md:hidden">
      <div className="grid grid-cols-4 px-2 py-2">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-text-muted hover:text-white'
              }`
            }
          >
            <Icon size={21} />
            <span>{name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default MobileBottomNav
