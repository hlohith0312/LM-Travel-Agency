import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import MobileBottomNav from './MobileBottomNav'

export default function Layout() {
  const { pathname } = useLocation()
  const hideFooter = ['/booking'].some(p => pathname.startsWith(p))

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
      <MobileBottomNav />
    </div>
  )
}
