import { Link } from 'react-router-dom'
import { FaHome, FaSearch } from 'react-icons/fa'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-light pt-20 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-primary opacity-20 leading-none">404</div>
        <div className="text-6xl -mt-4 mb-4">✈️</div>
        <h1 className="text-2xl font-black text-dark mb-2">Oops! Page Not Found</h1>
        <p className="text-gray-500 mb-8 text-sm">
          Looks like this page took a wrong flight! The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary flex items-center gap-2 justify-center">
            <FaHome /> Go Home
          </Link>
          <Link to="/packages" className="btn-outline flex items-center gap-2 justify-center">
            <FaSearch /> Explore Packages
          </Link>
        </div>
      </div>
    </div>
  )
}
