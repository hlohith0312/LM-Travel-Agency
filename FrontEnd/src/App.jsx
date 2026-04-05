import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { useAdminAuth } from './context/AdminAuthContext'
import Layout from './components/layout/Layout'
import LoadingSpinner from './components/common/LoadingSpinner'

// Customer-facing pages
const Home         = lazy(() => import('./pages/Home'))
const Flights      = lazy(() => import('./pages/Flights'))
const Hotels       = lazy(() => import('./pages/Hotels'))
const HotelDetail  = lazy(() => import('./pages/HotelDetail'))
const Packages     = lazy(() => import('./pages/Packages'))
const PackageDetail= lazy(() => import('./pages/PackageDetail'))
const Trains       = lazy(() => import('./pages/Trains'))
const Buses        = lazy(() => import('./pages/Buses'))
const Destinations = lazy(() => import('./pages/Destinations'))
const DestinationDetail = lazy(() => import('./pages/DestinationDetail'))
const Booking      = lazy(() => import('./pages/Booking'))
const MyBookings   = lazy(() => import('./pages/MyBookings'))
const BookingDetail= lazy(() => import('./pages/BookingDetail'))
const Login        = lazy(() => import('./pages/Login'))
const Register     = lazy(() => import('./pages/Register'))
const Profile      = lazy(() => import('./pages/Profile'))
const AIPlanner    = lazy(() => import('./pages/AIPlanner'))
const OffersList   = lazy(() => import('./pages/OffersList'))
const About        = lazy(() => import('./pages/About'))
const Contact      = lazy(() => import('./pages/Contact'))
const NotFound     = lazy(() => import('./pages/NotFound'))
const PNRStatus      = lazy(() => import('./pages/PNRStatus'))
const RunningStatus  = lazy(() => import('./pages/RunningStatus'))
const TrainBooking   = lazy(() => import('./pages/TrainBooking'))
const BusSearch      = lazy(() => import('./pages/BusSearch'))
const BusBooking     = lazy(() => import('./pages/BusBooking'))
const BusTicketStatus= lazy(() => import('./pages/BusTicketStatus'))
const BusTrack       = lazy(() => import('./pages/BusTrack'))

// Admin pages (all under AdminLayout)
const AdminLogin   = lazy(() => import('./pages/admin/AdminLogin'))
const AdminLayout  = lazy(() => import('./pages/admin/AdminLayout'))

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner fullPage />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

const AdminAuthRoute = ({ children }) => {
  const { isAdminAuthenticated, adminLoading } = useAdminAuth()
  if (adminLoading) return <LoadingSpinner fullPage />
  if (!isAdminAuthenticated) return <Navigate to="/admin/login" replace />
  return children
}

const FullPageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-light">
    <LoadingSpinner size="lg" />
  </div>
)

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <ScrollToTop />
      <Routes>

        {/* ── Admin routes (separate layout, separate auth) ── */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={
          <AdminAuthRoute>
            <AdminLayout />
          </AdminAuthRoute>
        } />

        {/* ── Customer-facing routes (shared Layout) ── */}
        <Route element={<Layout />}>
          <Route path="/"                        element={<Home />} />
          <Route path="/flights"                 element={<Flights />} />
          <Route path="/hotels"                  element={<Hotels />} />
          <Route path="/hotels/:id"              element={<HotelDetail />} />
          <Route path="/packages"                element={<Packages />} />
          <Route path="/packages/:slug"          element={<PackageDetail />} />
          <Route path="/trains"                  element={<Trains />} />
          <Route path="/trains/pnr-status"       element={<PNRStatus />} />
          <Route path="/trains/running-status"   element={<RunningStatus />} />
          <Route path="/train-booking"           element={<ProtectedRoute><TrainBooking /></ProtectedRoute>} />
          <Route path="/buses"                   element={<Buses />} />
          <Route path="/buses/search"            element={<BusSearch />} />
          <Route path="/bus-booking"             element={<ProtectedRoute><BusBooking /></ProtectedRoute>} />
          <Route path="/buses/ticket-status"     element={<BusTicketStatus />} />
          <Route path="/buses/track/:id"         element={<BusTrack />} />
          <Route path="/destinations"            element={<Destinations />} />
          <Route path="/destinations/:slug"      element={<DestinationDetail />} />
          <Route path="/offers"                  element={<OffersList />} />
          <Route path="/about"                   element={<About />} />
          <Route path="/contact"                 element={<Contact />} />
          <Route path="/ai-planner"              element={<AIPlanner />} />
          <Route path="/login"                   element={<Login />} />
          <Route path="/register"                element={<Register />} />
          <Route path="/booking/:type/:id"       element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/my-bookings"             element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/my-bookings/:id"         element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />
          <Route path="/profile"                 element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="*"                        element={<NotFound />} />
        </Route>

      </Routes>
    </Suspense>
  )
}
