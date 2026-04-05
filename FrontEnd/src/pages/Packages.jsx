import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  FaBoxOpen, FaSearch, FaFilter, FaMapMarkerAlt, FaClock,
  FaUsers, FaCheck, FaTimes, FaGlobeAsia, FaFire, FaHeart,
} from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import StarRating from '../components/common/StarRating'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ImageWithFallback from '../components/ImageWithFallback'

const THEME_ICONS = {
  honeymoon: '💑', family: '👨‍👩‍👧', adventure: '🧗', pilgrimage: '🕌',
  budget: '💰', luxury: '👑', group: '👥', solo: '🎒',
}

function PackageCard({ pkg }) {
  const navigate = useNavigate()
  const discounted = pkg.discount_percent > 0
    ? Math.round(pkg.pricing.per_person * (1 - pkg.discount_percent / 100))
    : pkg.pricing.per_person

  return (
    <div
      className="card overflow-hidden cursor-pointer group hover:-translate-y-1 transition-all duration-300"
      onClick={() => navigate(`/packages/${pkg.slug}`)}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <ImageWithFallback
          src={pkg.thumbnail || pkg.photo_url}
          alt={pkg.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          fallbackPath="/images/misc/placeholder-package.jpg"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {pkg.discount_percent > 0 && (
            <span className="bg-secondary text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {pkg.discount_percent}% OFF
            </span>
          )}
          {pkg.is_featured && (
            <span className="bg-yellow-400 text-dark text-xs font-bold px-2 py-0.5 rounded-full">⭐ Featured</span>
          )}
        </div>

        {pkg.is_international && (
          <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 text-xs font-bold text-primary flex items-center gap-1">
            <FaGlobeAsia className="text-xs" /> International
          </div>
        )}

        {/* Bottom overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="flex gap-1 flex-wrap">
            {(pkg.themes || []).slice(0, 2).map(t => (
              <span key={t} className="bg-white/80 text-dark text-xs px-1.5 py-0.5 rounded-full capitalize font-medium">
                {THEME_ICONS[t] || '🌍'} {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex justify-between items-start gap-2 mb-1">
          <h3 className="font-bold text-dark text-sm leading-snug line-clamp-2 flex-1">{pkg.title}</h3>
          <div className="flex-shrink-0 text-right">
            {pkg.discount_percent > 0 && (
              <div className="text-gray-400 text-xs line-through">{formatINR(pkg.pricing.per_person)}</div>
            )}
            <div className="text-primary font-black text-base">{formatINR(discounted)}</div>
            <div className="text-gray-400 text-xs">/person</div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
          <span className="flex items-center gap-1"><FaMapMarkerAlt className="text-secondary" />{pkg.destination}</span>
          <span className="flex items-center gap-1"><FaClock />{pkg.duration.nights}N/{pkg.duration.days}D</span>
        </div>

        <StarRating rating={pkg.rating} showNumber size="sm" count={pkg.review_count} />

        {/* Inclusions preview */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-1">
          {(pkg.inclusions || []).slice(0, 3).map((inc, i) => (
            <span key={i} className="text-xs text-green-700 bg-green-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <FaCheck className="text-[9px]" /> {inc.split(' ')[0]}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="text-xs text-gray-400">
            {pkg.pricing.group_size?.min}–{pkg.pricing.group_size?.max} persons
          </div>
          <button
            onClick={e => {
              e.stopPropagation()
              navigate(`/packages/${pkg.slug}`)
            }}
            className="btn-primary px-4 py-1.5 text-xs"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Packages() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('destination') || '')
  const [theme, setTheme] = useState('')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [maxDuration, setMaxDuration] = useState('')
  const [international, setInternational] = useState(false)
  const [sortBy, setSortBy] = useState('featured')

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['packages', search, theme, maxPrice, maxDuration, international, sortBy],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (theme) params.set('theme', theme)
      if (maxPrice) params.set('max_price', maxPrice)
      if (maxDuration) params.set('duration', maxDuration)
      if (international) params.set('international', 'true')
      params.set('sort', sortBy)
      const res = await api.get(`/packages?${params}`)
      return res.data.packages || res.data
    },
    staleTime: 2 * 60 * 1000,
  })

  const packages = data || []

  return (
    <div className="min-h-screen bg-light pt-16">
      {/* Search header */}
      <div className="bg-gradient-to-r from-primary to-blue-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-white font-black text-2xl mb-1">Holiday Packages</h1>
          <p className="text-blue-200 text-sm mb-5">Curated travel experiences across India and the world</p>
          <div className="flex flex-col md:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input-field pl-9"
                placeholder="Search destination (e.g. Goa, Kashmir)"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && refetch()}
              />
            </div>
            <button onClick={() => refetch()} className="btn-secondary px-8 flex items-center gap-2">
              <FaSearch /> Explore
            </button>
          </div>

          {/* Type chips */}
          <div className="flex gap-2 mt-4 flex-wrap">
            <button
              onClick={() => setInternational(false)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${!international ? 'bg-white text-primary' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              🇮🇳 Domestic
            </button>
            <button
              onClick={() => setInternational(true)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${international ? 'bg-white text-primary' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              ✈️ International
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="card p-4 sticky top-20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-dark flex items-center gap-2"><FaFilter className="text-primary" /> Filters</h3>
                <button onClick={() => { setTheme(''); setMaxPrice(''); setMaxDuration('') }} className="text-xs text-primary hover:underline">Clear</button>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sort By</label>
                <select className="input-field text-sm" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="featured">Featured First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Rating</option>
                  <option value="duration_asc">Duration: Short First</option>
                </select>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Package Theme</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(THEME_ICONS).map(([t, icon]) => (
                    <button
                      key={t}
                      onClick={() => setTheme(theme === t ? '' : t)}
                      className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                        theme === t ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-primary'
                      }`}
                    >
                      {icon} {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Max Budget/Person</label>
                <select className="input-field text-sm" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}>
                  <option value="">Any Budget</option>
                  <option value="10000">Under ₹10,000</option>
                  <option value="25000">Under ₹25,000</option>
                  <option value="50000">Under ₹50,000</option>
                  <option value="100000">Under ₹1,00,000</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Max Duration</label>
                <select className="input-field text-sm" value={maxDuration} onChange={e => setMaxDuration(e.target.value)}>
                  <option value="">Any Duration</option>
                  <option value="3">Up to 3 days</option>
                  <option value="5">Up to 5 days</option>
                  <option value="7">Up to 7 days</option>
                  <option value="10">Up to 10 days</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-600 text-sm">
                {isLoading ? 'Finding packages...' : `${packages.length} package${packages.length !== 1 ? 's' : ''} found`}
              </p>
            </div>

            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="card p-8 text-center">
                <div className="text-4xl mb-2">📦</div>
                <p className="text-gray-500">Could not load packages. Make sure the backend is running.</p>
              </div>
            ) : packages.length === 0 ? (
              <div className="card p-12 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="font-bold text-dark text-lg mb-2">No Packages Found</h3>
                <p className="text-gray-500 text-sm">Try clearing filters or searching for a different destination.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {packages.map(pkg => <PackageCard key={pkg._id} pkg={pkg} />)}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="h-16 md:hidden" />
    </div>
  )
}
