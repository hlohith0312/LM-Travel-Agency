import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FaMapMarkerAlt, FaStar, FaGlobeAsia, FaHotel, FaBoxOpen, FaInfoCircle, FaCheckSquare } from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StarRating from '../components/common/StarRating'
import ImageWithFallback from '../components/ImageWithFallback'

export default function DestinationDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  const { data: dest, isLoading, error } = useQuery({
    queryKey: ['destination', slug],
    queryFn: async () => {
      const res = await api.get(`/destinations/${slug}`)
      return res.data.destination || res.data
    }
  })

  // Fetch related packages for this destination
  const { data: packages = [] } = useQuery({
    queryKey: ['packages', dest?.name],
    queryFn: async () => {
      const res = await api.get(`/packages?destination=${dest.name}&limit=4`)
      return res.data.packages || res.data
    },
    enabled: !!dest?.name
  })

  // Fetch related hotels for this destination
  const { data: hotels = [] } = useQuery({
    queryKey: ['hotels', dest?.city || dest?.name],
    queryFn: async () => {
      const res = await api.get(`/hotels?city=${dest.name}&limit=4`)
      return res.data.hotels || res.data
    },
    enabled: !!dest?.name
  })

  if (isLoading) return <div className="min-h-screen pt-20"><LoadingSpinner /></div>
  if (error || !dest) return <div className="min-h-screen pt-32 text-center text-xl text-gray-500">Destination not found</div>

  return (
    <div className="min-h-screen bg-light pb-20 pt-16">
      {/* Hero */}
      <div className="relative h-[50vh] md:h-[60vh]">
        <ImageWithFallback src={dest.photo_url} alt={dest.name} className="w-full h-full object-cover" fallbackPath="/images/misc/placeholder-destination.jpg" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 max-w-7xl mx-auto text-white">
          <div className="flex flex-wrap gap-2 mb-3">
            {dest.type?.map(t => (
              <span key={t} className="bg-primary/90 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm shadow-sm">{t}</span>
            ))}
            {dest.is_trending && <span className="bg-red-500/90 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm">🔥 Trending</span>}
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-3">{dest.name}</h1>
          <p className="text-lg md:text-xl font-medium text-gray-200 mb-4 max-w-3xl line-clamp-2 md:line-clamp-none">{dest.short_description}</p>
          
          <div className="flex flex-wrap items-center gap-6 text-sm md:text-base font-semibold border-t border-white/20 pt-4 mt-4">
            <span className="flex items-center gap-2"><FaMapMarkerAlt className="text-secondary" /> {dest.state}, {dest.country}</span>
            <span className="flex items-center gap-2"><FaGlobeAsia className="text-blue-300" /> {dest.continent}</span>
            <span className="flex items-center gap-2">⭐ {dest.rating?.toFixed(1)} / 5</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="card p-6 md:p-8">
              <h2 className="text-2xl font-black text-dark mb-4">About {dest.name}</h2>
              <p className="text-gray-600 leading-relaxed text-lg">{dest.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card p-6 bg-gradient-to-br from-blue-50 to-white">
                <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">🎯 Must Visit Spots</h3>
                <ul className="space-y-3">
                  {dest.popular_spots?.map((spot, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                      <div className="w-2 rounded-full h-2 bg-secondary" /> {spot}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-6 bg-gradient-to-br from-orange-50 to-white">
                <h3 className="text-lg font-bold text-orange-600 mb-4 flex items-center gap-2">🍽️ Local Cuisine to Try</h3>
                <ul className="space-y-3">
                  {dest.local_cuisine?.map((food, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                      <FaCheckSquare className="text-orange-400" /> {food}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Packages Section */}
            {packages.length > 0 && (
              <div className="mt-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-dark flex items-center gap-2"><FaBoxOpen className="text-primary" /> Top Packages in {dest.name}</h2>
                  <button onClick={() => navigate(`/packages?destination=${dest.name}`)} className="text-primary font-bold hover:underline">View All</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {packages.map(pkg => (
                    <div key={pkg._id} onClick={() => navigate(`/packages/${pkg.slug}`)} className="card p-0 overflow-hidden cursor-pointer group hover:-translate-y-1 transition-transform">
                      <ImageWithFallback src={pkg.thumbnail || pkg.photo_url} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500" fallbackPath="/images/misc/placeholder-package.jpg" loading="lazy" />
                      <div className="p-4">
                        <h3 className="font-bold text-dark line-clamp-1 mb-1">{pkg.title}</h3>
                        <p className="text-xs text-gray-500 mb-2">{pkg.duration.nights}N/{pkg.duration.days}D</p>
                        <div className="font-black text-primary text-lg">{formatINR(pkg.pricing.per_person)} <span className="text-xs font-normal text-gray-400">/person</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hotels Section */}
            {hotels.length > 0 && (
              <div className="mt-12 pb-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-dark flex items-center gap-2"><FaHotel className="text-primary" /> Top Hotels in {dest.name}</h2>
                  <button onClick={() => navigate(`/hotels?city=${dest.name}`)} className="text-primary font-bold hover:underline">View All</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {hotels.map(h => (
                    <div key={h._id} onClick={() => navigate(`/hotels/${h._id}`)} className="card p-0 overflow-hidden cursor-pointer group hover:-translate-y-1 transition-transform border border-gray-100">
                      <div className="relative">
                        <ImageWithFallback src={h.photo_url} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500" fallbackPath="/images/misc/placeholder-destination.jpg" loading="lazy" />
                        <div className="absolute top-2 right-2 bg-white/90 px-2 py-0.5 rounded text-xs font-bold shadow-sm">⭐ {h.rating}</div>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1 mb-1 justify-between">
                          <h3 className="font-bold text-dark line-clamp-1 flex-1">{h.name}</h3>
                          <span className="text-xs font-bold text-gray-400 border border-gray-200 px-1 rounded">{h.star_rating}★</span>
                        </div>
                        <p className="text-xs text-secondary mb-2 line-clamp-1">{h.address}</p>
                        <div className="font-black text-primary text-lg">{formatINR(h.base_price)} <span className="text-xs font-normal text-gray-400">/night</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24 bg-white border border-gray-100 shadow-xl shadow-gray-200/50">
              <h3 className="text-xl font-bold border-b border-gray-100 pb-4 mb-4">Quick Facts</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Best Time to Visit</div>
                  <div className="font-semibold text-dark">{dest.best_season}</div>
                </div>
                
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Avg Budget / Day</div>
                  <div className="font-black text-primary text-xl">{formatINR(dest.avg_budget_per_day)}</div>
                  <div className="text-xs text-gray-500 mt-0.5">Excludes accommodation</div>
                </div>

                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Languages Spoken</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {dest.languages_spoken?.map(l => <span key={l} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">{l}</span>)}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Nearest Airport</div>
                  <div className="font-semibold text-dark inline-block border-2 border-dashed border-gray-300 px-2 py-0.5 rounded bg-gray-50">{dest.airport_code || 'N/A'}</div>
                </div>

                {dest.visa_required !== undefined && (
                  <div className={`p-3 rounded-lg mt-4 ${dest.visa_required ? 'bg-orange-50 border border-orange-100' : 'bg-green-50 border border-green-100'}`}>
                    <div className="flex items-center gap-2 text-sm font-bold mb-1">
                      <FaInfoCircle className={dest.visa_required ? "text-orange-500" : "text-green-600"} /> 
                      {dest.visa_required ? 'Visa Required' : 'Visa Free / On Arrival'}
                    </div>
                    {dest.visa_required && (
                      <div className="text-xs text-gray-600 pl-6">
                        Fee: ${dest.visa_fee_usd} • Processing: ~{dest.visa_processing_days} days
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-8 gap-3 flex flex-col">
                <button onClick={() => navigate(`/packages?destination=${dest.name}`)} className="btn-primary w-full py-3 shadow-md">
                  Find Packages
                </button>
                <button onClick={() => navigate(`/hotels?city=${dest.name}`)} className="w-full py-3 rounded-xl font-bold border-2 border-primary text-primary hover:bg-blue-50 transition-colors">
                  Find Hotels
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
