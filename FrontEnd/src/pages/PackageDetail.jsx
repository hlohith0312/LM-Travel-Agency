import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FaMapMarkerAlt, FaStar, FaClock, FaCheck, FaTimes, FaRupeeSign, FaInfoCircle, FaCalendarAlt } from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StarRating from '../components/common/StarRating'
import ImageWithFallback from '../components/ImageWithFallback'

export default function PackageDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('itinerary')
  const [travelers, setTravelers] = useState(2)
  const [date, setDate] = useState('')

  const { data: pkg, isLoading, error } = useQuery({
    queryKey: ['package', slug],
    queryFn: async () => {
      const res = await api.get(`/packages/${slug}`)
      return res.data.package || res.data
    }
  })

  if (isLoading) return <div className="min-h-screen pt-20"><LoadingSpinner /></div>
  if (error || !pkg) return <div className="min-h-screen pt-32 text-center text-xl text-gray-500">Package not found</div>

  const discounted = pkg.discount_percent > 0 
    ? Math.round(pkg.pricing.per_person * (1 - pkg.discount_percent / 100))
    : pkg.pricing.per_person

  const getTotalPrice = () => {
    let base = pkg.pricing.per_person
    if (travelers >= 4 && pkg.pricing.group_4 > 0) base = pkg.pricing.group_4 / 4
    else if (travelers >= 2 && pkg.pricing.per_couple > 0) base = pkg.pricing.per_couple / 2
    
    const finalPerPerson = pkg.discount_percent > 0 ? Math.round(base * (1 - pkg.discount_percent / 100)) : base
    return finalPerPerson * travelers
  }

  return (
    <div className="min-h-screen bg-light pt-16 pb-20">
      {/* Hero Header */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <ImageWithFallback src={pkg.photo_url} alt={pkg.title} className="w-full h-full object-cover" fallbackPath="/images/misc/placeholder-package.jpg" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 max-w-7xl mx-auto text-white">
          <div className="flex flex-wrap gap-2 mb-3">
            {pkg.themes?.map(t => (
              <span key={t} className="bg-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">{t}</span>
            ))}
          </div>
          <h1 className="text-3xl md:text-5xl font-black mb-2">{pkg.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm md:text-base text-gray-200">
            <span className="flex items-center gap-1"><FaMapMarkerAlt className="text-secondary" /> {pkg.destination}</span>
            <span className="flex items-center gap-1"><FaClock className="text-secondary" /> {pkg.duration?.nights}N / {pkg.duration?.days}D</span>
            <div className="flex items-center gap-2">
              <StarRating rating={pkg.rating} className="text-yellow-400" />
              <span className="underline cursor-pointer">{pkg.review_count} Reviews</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Highlights */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4">Tour Highlights</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pkg.highlights?.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-700">
                  <FaStar className="text-yellow-400 mt-1 flex-shrink-0" /> {h}
                </li>
              ))}
            </ul>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 sticky top-16 bg-light z-10 pt-2">
            {['Itinerary', 'Inclusions', 'Policies'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase() ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-dark'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {activeTab === 'itinerary' && (
              <div className="space-y-6 pt-4">
                {pkg.itinerary?.map((day) => (
                  <div key={day.day} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-primary flex items-center justify-center font-bold flex-shrink-0">
                        D{day.day}
                      </div>
                      {day.day !== pkg.itinerary.length && <div className="w-0.5 h-full bg-blue-100 my-1" />}
                    </div>
                    <div className="pb-6">
                      <h3 className="text-lg font-bold text-dark">{day.title}</h3>
                      <p className="text-gray-600 mt-1 mb-3">{day.description}</p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {day.activities?.map((act, i) => (
                          <span key={i} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">{act}</span>
                        ))}
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-sm flex gap-4 text-gray-600 border border-gray-100">
                        {day.hotel && <div>🏨 <span className="font-semibold text-dark">{day.hotel}</span></div>}
                        {day.meals?.length > 0 && <div>🍽️ {day.meals.join(', ')}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'inclusions' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div>
                  <h3 className="text-lg font-bold text-green-700 flex items-center gap-2 mb-4"><FaCheck /> What's Included</h3>
                  <ul className="space-y-3">
                    {pkg.inclusions?.map((inc, i) => (
                      <li key={i} className="flex gap-2 text-gray-700"><FaCheck className="text-green-500 mt-1 flex-shrink-0" /> {inc}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-red-700 flex items-center gap-2 mb-4"><FaTimes /> Not Included</h3>
                  <ul className="space-y-3">
                    {pkg.exclusions?.map((exc, i) => (
                      <li key={i} className="flex gap-2 text-gray-700"><FaTimes className="text-red-500 mt-1 flex-shrink-0" /> {exc}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'policies' && (
              <div className="space-y-6 pt-4">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                  <h3 className="font-bold text-primary flex items-center gap-2 mb-2"><FaInfoCircle /> Important Notes</h3>
                  <ul className="list-disc pl-5 space-y-1 text-gray-700 text-sm">
                    {pkg.important_notes?.length > 0 ? pkg.important_notes.map((n, i) => <li key={i}>{n}</li>) : <li>No special notes for this package.</li>}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-dark mb-2">Cancellation Policy</h3>
                  <p className="text-gray-600 text-sm whitespace-pre-wrap">{pkg.cancellation_policy}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
              <div>
                <p className="text-gray-500 text-sm">Starting from</p>
                <div className="flex items-end gap-2 text-dark">
                  <span className="text-3xl font-black">{formatINR(discounted)}</span>
                  <span className="text-sm text-gray-400 mb-1">/person</span>
                </div>
                {pkg.discount_percent > 0 && <p className="text-sm text-gray-400 line-through mt-1">{formatINR(pkg.pricing.per_person)}</p>}
              </div>
              <div className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Available</div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Travel Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="date" 
                    className="input-field pl-10" 
                    value={date} 
                    onChange={e => setDate(e.target.value)}
                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Travelers</label>
                <select className="input-field" value={travelers} onChange={e => setTravelers(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Person' : 'People'}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {travelers >= 4 && pkg.pricing.group_4 > 0 ? "Group rate applied!" : travelers >= 2 && pkg.pricing.per_couple > 0 ? "Couple/Twin sharing rate applied!" : "Standard rate applied."}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Base Price x {travelers}</span>
                <span>{formatINR(getTotalPrice())}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Taxes & Fees</span>
                <span>Includes 5% GST</span>
              </div>
              <div className="border-t border-gray-200 mt-3 pt-3 flex justify-between font-black text-lg text-primary">
                <span>Total Amount</span>
                <span>{formatINR(getTotalPrice())}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate(`/booking/package/${pkg._id}`, { state: { pkg, travelers, date, totalAmount: getTotalPrice() }})}
              disabled={!date}
              className="btn-primary w-full py-3 text-lg font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {date ? 'Proceed to Book' : 'Select Date to Book'}
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">You won't be charged yet</p>
          </div>
        </div>

      </div>
    </div>
  )
}
