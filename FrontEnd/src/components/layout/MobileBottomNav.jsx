import { NavLink } from 'react-router-dom'
import { FaHome, FaPlane, FaBoxOpen, FaHotel, FaUser } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'

const tabs = [
  { to: '/', icon: <FaHome />, label: 'Home', exact: true },
  { to: '/flights', icon: <FaPlane />, label: 'Flights' },
  { to: '/packages', icon: <FaBoxOpen />, label: 'Packages' },
  { to: '/hotels', icon: <FaHotel />, label: 'Hotels' },
]

export default function MobileBottomNav() {
  const { isAuthenticated } = useAuth()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg pb-safe">
      <div className="flex items-stretch">
        {tabs.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 text-xs transition ${
                isActive ? 'text-primary' : 'text-gray-500 hover:text-primary'
              }`
            }
          >
            <span className="text-lg mb-0.5">{icon}</span>
            {label}
          </NavLink>
        ))}
        <NavLink
          to={isAuthenticated ? '/profile' : '/login'}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center py-2 text-xs transition ${
              isActive ? 'text-primary' : 'text-gray-500 hover:text-primary'
            }`
          }
        >
          <span className="text-lg mb-0.5"><FaUser /></span>
          {isAuthenticated ? 'Profile' : 'Login'}
        </NavLink>
      </div>
    </nav>
  )
}
