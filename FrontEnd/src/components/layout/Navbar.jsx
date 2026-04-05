import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatINR } from '../../utils/formatCurrency'
import {
  FaPlane, FaHotel, FaBoxOpen, FaTrain, FaBus, FaMapMarkedAlt,
  FaUser, FaBell, FaSignOutAlt, FaBars, FaTimes, FaTag,
  FaRobot, FaBookmark, FaChevronDown, FaWallet,
} from 'react-icons/fa'

const navItems = [
  { label: 'Flights',      to: '/flights',      icon: <FaPlane /> },
  { label: 'Hotels',       to: '/hotels',       icon: <FaHotel /> },
  { label: 'Packages',     to: '/packages',     icon: <FaBoxOpen /> },
  { label: 'Trains',       to: '/trains',       icon: <FaTrain /> },
  { label: 'Buses',        to: '/buses',        icon: <FaBus /> },
  { label: 'Destinations', to: '/destinations', icon: <FaMapMarkedAlt /> },
]

export default function Navbar() {
  const { isAuthenticated, user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-primary'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-lg ${scrolled ? 'bg-primary text-white' : 'bg-white text-primary'}`}>
              LM
            </div>
            <div>
              <div className={`font-bold text-base leading-tight ${scrolled ? 'text-primary' : 'text-white'}`}>LM Travel Agency</div>
              <div className={`text-[10px] leading-tight ${scrolled ? 'text-gray-500' : 'text-blue-200'}`}>Explore India, Your Way</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    scrolled
                      ? isActive ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'
                      : isActive ? 'bg-white/20 text-white' : 'text-blue-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="text-xs">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/offers"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  scrolled
                    ? isActive ? 'bg-secondary text-white' : 'text-secondary hover:bg-orange-50'
                    : isActive ? 'bg-secondary text-white' : 'text-yellow-300 hover:bg-white/10'
                }`
              }
            >
              <FaTag className="text-xs" />
              Offers
            </NavLink>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2">
            {/* AI Planner button (desktop) */}
            <Link
              to="/ai-planner"
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                scrolled ? 'bg-accent text-white hover:bg-green-700' : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <FaRobot className="text-xs" />
              AI Planner
            </Link>

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    scrolled ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/10 text-white'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${scrolled ? 'bg-primary text-white' : 'bg-white text-primary'}`}>
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block max-w-[80px] truncate">{user?.name?.split(' ')[0]}</span>
                  <FaChevronDown className={`text-xs transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-slide-up">
                    {/* User info */}
                    <div className="px-4 py-3 bg-gradient-to-r from-primary to-blue-700 text-white">
                      <div className="font-semibold">{user?.name}</div>
                      <div className="text-xs text-blue-200">{user?.email}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <FaWallet className="text-xs" />
                        <span className="text-xs">{formatINR(user?.wallet_balance || 0)} wallet</span>
                        <span className="text-xs ml-auto">🏆 {user?.loyalty_points || 0} pts</span>
                      </div>
                    </div>
                    {/* Menu items */}
                    <div className="py-1">
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                        <FaUser className="text-primary" /> My Profile
                      </Link>
                      <Link to="/my-bookings" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                        <FaBookmark className="text-primary" /> My Bookings
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                          <FaBell className="text-primary" /> Admin Dashboard
                        </Link>
                      )}
                      <hr className="my-1 border-gray-100" />
                      <button onClick={handleLogout} className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition">
                        <FaSignOutAlt /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className={`hidden md:block px-4 py-2 rounded-lg text-sm font-medium transition ${scrolled ? 'text-primary hover:bg-blue-50' : 'text-white hover:bg-white/10'}`}>
                  Log In
                </Link>
                <Link to="/register" className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${scrolled ? 'bg-primary text-white hover:bg-blue-900' : 'bg-white text-primary hover:bg-blue-50'}`}>
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2 rounded-lg ${scrolled ? 'text-gray-600 hover:bg-gray-100' : 'text-white hover:bg-white/10'}`}
            >
              {mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-slide-up">
          <div className="px-4 py-3 flex flex-col gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                    isActive ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                {item.icon} {item.label}
              </NavLink>
            ))}
            <NavLink to="/offers" onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${isActive ? 'bg-secondary text-white' : 'text-secondary hover:bg-orange-50'}`}>
              <FaTag /> Offers
            </NavLink>
            <NavLink to="/ai-planner" onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${isActive ? 'bg-accent text-white' : 'text-accent hover:bg-green-50'}`}>
              <FaRobot /> AI Trip Planner
            </NavLink>
            {!isAuthenticated && (
              <div className="flex gap-2 mt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-xl border border-primary text-primary text-sm font-semibold">Log In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-xl bg-primary text-white text-sm font-semibold">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
