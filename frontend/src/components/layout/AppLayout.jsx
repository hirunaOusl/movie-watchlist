
import { Outlet } from 'react-router-dom'
import TopNavbar from './TopNavbar'
import MobileBottomNav from './MobileBottomNav'

function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="hidden md:block">
        <TopNavbar />
      </div>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-6 pb-24 md:px-6 md:py-8 lg:pb-8">
        <Outlet />
      </main>

      <MobileBottomNav />
    </div>
  )
}

export default AppLayout
