import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FaSearch, FaMapMarkerAlt, FaStar, FaFire, FaHeart, FaGlobeAsia } from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import StarRating from '../components/common/StarRating'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ImageWithFallback from '../components/ImageWithFallback'

const TYPES = [
  { value: '', label: '🌍 All' },
  { value: 'beach', label: '🏖️ Beach' },
  { value: 'hill', label: '🏔️ Hill' },
  { value: 'heritage', label: '🏛️ Heritage' },
  { value: 'adventure', label: '🧗 Adventure' },
  { value: 'pilgrimage', label: '🕌 Pilgrimage' },
  { value: 'wildlife', label: '🦁 Wildlife' },
  { value: 'city', label: '🏙️ City' },
  { value: 'honeymoon', label: '💑 Honeymoon' },
  { value: 'offbeat', label: '🗺️ Offbeat' },
  { value: 'international', label: '✈️ International' },
]

function DestinationCard({ dest }) {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate(`/destinations/${dest.slug}`)}
      className="relative rounded-2xl overflow-hidden cursor-pointer group h-64 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      <ImageWithFallback
        src={dest.thumbnail || dest.photo_url}
        alt={dest.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        fallbackPath="/images/misc/placeholder-destination.jpg"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
      {dest.is_trending && (
        <span className="absolute top-3 left-3 bg-secondary text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <FaFire className="text-xs" /> Trending
        </span>
      )}
      {dest.is_featured && !dest.is_trending && (
        <span className="absolute top-3 left-3 bg-yellow-400 text-dark text-xs font-bold px-2 py-0.5 rounded-full">⭐ Featured</span>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
        <h3 className="font-bold text-lg leading-tight">{dest.name}</h3>
        <p className="text-gray-300 text-xs flex items-center gap-1">
          <FaMapMarkerAlt className="text-secondary" /> {dest.state}, {dest.country}
        </p>
        <div className="flex items-center justify-between mt-2">
          <StarRating rating={dest.rating} showNumber size="sm" count={dest.review_count} />
          <span className="text-xs bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
            From {formatINR(dest.avg_budget_per_day)}/day
          </span>
        </div>
        <div className="flex flex-wrap gap-1 mt-1.5">
          {(dest.best_time_to_visit?.months || []).slice(0, 3).map(m => (
            <span key={m} className="text-xs bg-white/20 px-1.5 py-0.5 rounded-full">{m}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Destinations() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const navigate = useNavigate()

  const { data, isLoading, error } = useQuery({
    queryKey: ['destinations', search, type],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (type) params.set('type', type)
      const res = await api.get(`/destinations?${params}`)
      return res.data.destinations || res.data
    },
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className="min-h-screen bg-light pt-16">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-primary to-blue-900 py-16 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1400')] opacity-10 bg-cover bg-center" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="text-5xl mb-3">🌍</div>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-2">Explore Destinations</h1>
          <p className="text-blue-200 mb-8">Discover handpicked places across India and the world</p>
          <div className="flex gap-3 max-w-xl mx-auto">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input-field pl-9 w-full"
                placeholder="Search city, state, or destination..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Type filter */}
        <div className="flex gap-2 flex-wrap mb-6">
          {TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                type === t.value ? 'bg-primary text-white border-primary' : 'border-gray-300 text-gray-600 hover:border-primary hover:text-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {isLoading ? <LoadingSpinner /> :
          error ? <div className="card p-8 text-center text-gray-500">Could not load destinations.</div> :
          (data || []).length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-bold text-dark text-lg mb-2">No Destinations Found</h3>
              <p className="text-gray-500 text-sm">Try a different search query or filter.</p>
            </div>
          ) : (
            <>
              <p className="text-gray-500 text-sm mb-4">{(data || []).length} destinations found</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {(data || []).map(dest => <DestinationCard key={dest._id} dest={dest} />)}
              </div>
            </>
          )
        }
      </div>
      <div className="h-16 md:hidden" />
    </div>
  )
}
