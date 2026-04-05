import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import {
  FaPlane, FaHotel, FaBoxOpen, FaTrain, FaBus, FaSearch,
  FaMapMarkerAlt, FaCalendarAlt, FaUser, FaArrowRight,
  FaShieldAlt, FaHeadset, FaPercent, FaStar, FaFire,
  FaHeart, FaGlobeAsia, FaUmbrellaBeach, FaMountain,
  FaLandmark, FaRobot, FaCheckCircle,
} from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import StarRating from '../components/common/StarRating'
import LoadingSpinner from '../components/common/LoadingSpinner'

import ImageWithFallback from '../components/ImageWithFallback'

const HERO_IMAGES = [
  '/images/misc/hero-bg-1.jpg',
  '/images/misc/hero-bg-2.jpg',
  '/images/misc/hero-bg-3.jpg',
  '/images/misc/hero-bg-4.jpg',
  '/images/misc/hero-bg-5.jpg',
]

const TABS = [
  { id: 'flights',  label: 'Flights',  icon: <FaPlane /> },
  { id: 'hotels',   label: 'Hotels',   icon: <FaHotel /> },
  { id: 'packages', label: 'Packages', icon: <FaBoxOpen /> },
  { id: 'trains',   label: 'Trains',   icon: <FaTrain /> },
  { id: 'buses',    label: 'Buses',    icon: <FaBus /> },
]

const DEST_TYPES = [
  { label: 'All',         icon: <FaGlobeAsia />, value: '' },
  { label: 'Beach',       icon: <FaUmbrellaBeach />, value: 'beach' },
  { label: 'Hill',        icon: <FaMountain />, value: 'hill' },
  { label: 'Heritage',    icon: <FaLandmark />, value: 'heritage' },
  { label: 'Honeymoon',   icon: <FaHeart />, value: 'honeymoon' },
  { label: 'Adventure',   icon: '🧗', value: 'adventure' },
]

const OFFERS = [
  { title: 'Fly Free This Summer!', sub: 'Up to 30% OFF on domestic flights', code: 'SUMMER30', bg: 'from-blue-600 to-blue-800', img: '✈️' },
  { title: 'Hotel Staycation Deal', sub: 'Flat 25% OFF on 5-star hotels', code: 'HOTEL25', bg: 'from-purple-600 to-purple-800', img: '🏨' },
  { title: 'Maldives Dream Escape', sub: 'Packages from ₹34,999/couple', code: 'MALDIVES10', bg: 'from-teal-500 to-teal-700', img: '🏝️' },
  { title: 'Train Yatra Offer', sub: 'Extra ₹50 OFF on all train bookings', code: 'TRAIN50', bg: 'from-orange-500 to-red-600', img: '🚆' },
]

const WHY_US = [
  { icon: <FaShieldAlt className="text-3xl text-primary" />, title: 'Safe & Secure', desc: '100% secure payments. SSL encrypted checkout for your peace of mind.' },
  { icon: <FaPercent className="text-3xl text-secondary" />, title: 'Best Price Guarantee', desc: 'We match or beat any price. Get the best deals across all categories.' },
  { icon: <FaHeadset className="text-3xl text-accent" />, title: '24/7 Support', desc: 'Round-the-clock customer care, before, during, and after your trip.' },
  { icon: <FaCheckCircle className="text-3xl text-yellow-500" />, title: '1 Crore+ Happy Travelers', desc: 'Trusted by millions of travelers across India for their dream trips.' },
]

const STATS = [
  { value: '1 Cr+', label: 'Happy Travelers' },
  { value: '500+', label: 'Destinations' },
  { value: '50+', label: 'Airlines' },
  { value: '10K+', label: 'Hotels' },
]

// ─── Search Box ───────────────────────────────────────────────────────────────
function FlightSearch({ onSearch }) {
  const [trip, setTrip] = useState('one-way')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [travellers, setTravellers] = useState(1)
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    if (!from || !to || !date) return
    navigate(`/flights?from=${from}&to=${to}&date=${date}&travellers=${travellers}&trip=${trip}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex gap-4 mb-4">
        {['one-way','round-trip','multi-city'].map(t => (
          <label key={t} className="flex items-center gap-1.5 text-gray-700 font-medium text-sm cursor-pointer">
            <input type="radio" name="trip" value={t} checked={trip===t} onChange={()=>setTrip(t)} className="accent-secondary" />
            {t.replace('-',' ').replace(/\b\w/g,c=>c.toUpperCase())}
          </label>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="From (City or Airport)" value={from} onChange={e=>setFrom(e.target.value)} required />
        </div>
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="To (City or Airport)" value={to} onChange={e=>setTo(e.target.value)} required />
        </div>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" className="input-field pl-9" value={date} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]} onChange={e=>setDate(e.target.value)} required />
        </div>
        <div className="relative">
          <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select className="input-field pl-9" value={travellers} onChange={e=>setTravellers(e.target.value)}>
            {[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} Traveller{n>1?'s':''}</option>)}
          </select>
        </div>
      </div>
      <button type="submit" className="btn-secondary w-full md:w-auto px-10 flex items-center gap-2">
        <FaSearch /> Search Flights
      </button>
    </form>
  )
}

function HotelSearch() {
  const [city, setCity] = useState('')
  const [checkin, setCheckin] = useState('')
  const [checkout, setCheckout] = useState('')
  const [rooms, setRooms] = useState(1)
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    navigate(`/hotels?city=${city}&checkin=${checkin}&checkout=${checkout}&rooms=${rooms}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="City or Hotel Name" value={city} onChange={e=>setCity(e.target.value)} required />
        </div>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" className="input-field pl-9" placeholder="Check-in" value={checkin} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]} onChange={e=>setCheckin(e.target.value)} required />
        </div>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" className="input-field pl-9" placeholder="Check-out" value={checkout} min={checkin||new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]} onChange={e=>setCheckout(e.target.value)} required />
        </div>
        <div className="relative">
          <FaHotel className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select className="input-field pl-9" value={rooms} onChange={e=>setRooms(e.target.value)}>
            {[1,2,3,4,5].map(n=><option key={n} value={n}>{n} Room{n>1?'s':''}</option>)}
          </select>
        </div>
      </div>
      <button type="submit" className="btn-secondary w-full md:w-auto px-10 flex items-center gap-2">
        <FaSearch /> Search Hotels
      </button>
    </form>
  )
}

function PackageSearch() {
  const [dest, setDest] = useState('')
  const [month, setMonth] = useState('')
  const [budget, setBudget] = useState('')
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    navigate(`/packages?destination=${dest}&month=${month}&maxPrice=${budget}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="Destination (e.g. Goa, Kashmir)" value={dest} onChange={e=>setDest(e.target.value)} />
        </div>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select className="input-field pl-9" value={month} onChange={e=>setMonth(e.target.value)}>
            <option value="">Any Month</option>
            {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m=><option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="relative">
          <FaPercent className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select className="input-field pl-9" value={budget} onChange={e=>setBudget(e.target.value)}>
            <option value="">Any Budget</option>
            <option value="10000">Under ₹10,000</option>
            <option value="25000">Under ₹25,000</option>
            <option value="50000">Under ₹50,000</option>
            <option value="100000">Under ₹1,00,000</option>
          </select>
        </div>
      </div>
      <button type="submit" className="btn-secondary w-full md:w-auto px-10 flex items-center gap-2">
        <FaSearch /> Explore Packages
      </button>
    </form>
  )
}

function TrainSearch() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    navigate(`/trains?from=${from}&to=${to}&date=${date}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="From Station / City" value={from} onChange={e=>setFrom(e.target.value)} required />
        </div>
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="To Station / City" value={to} onChange={e=>setTo(e.target.value)} required />
        </div>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" className="input-field pl-9" value={date} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]} onChange={e=>setDate(e.target.value)} required />
        </div>
      </div>
      <button type="submit" className="btn-secondary w-full md:w-auto px-10 flex items-center gap-2">
        <FaSearch /> Search Trains
      </button>
    </form>
  )
}

function BusSearch() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    navigate(`/buses?from=${from}&to=${to}&date=${date}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="From City" value={from} onChange={e=>setFrom(e.target.value)} required />
        </div>
        <div className="relative">
          <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="To City" value={to} onChange={e=>setTo(e.target.value)} required />
        </div>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" className="input-field pl-9" value={date} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]} onChange={e=>setDate(e.target.value)} required />
        </div>
      </div>
      <button type="submit" className="btn-secondary w-full md:w-auto px-10 flex items-center gap-2">
        <FaSearch /> Search Buses
      </button>
    </form>
  )
}

// ─── Destination Card ─────────────────────────────────────────────────────────
function DestCard({ dest }) {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate(`/destinations/${dest.slug}`)}
      className="relative rounded-2xl overflow-hidden cursor-pointer group h-56 shadow-card hover:shadow-card-hover"
    >
      <ImageWithFallback
        src={dest.thumbnail || dest.photo_url}
        alt={dest.name}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        fallbackPath="/images/misc/placeholder-destination.jpg"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      {dest.is_trending && (
        <span className="absolute top-3 left-3 bg-secondary text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <FaFire className="text-xs" /> Trending
        </span>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-white font-bold text-lg leading-tight">{dest.name}</h3>
        <p className="text-gray-300 text-xs">{dest.state}, {dest.country}</p>
        <div className="flex items-center justify-between mt-1">
          <StarRating rating={dest.rating} showNumber size="sm" count={dest.review_count} />
          <span className="text-white text-xs font-medium bg-white/20 px-2 py-0.5 rounded-full">
            From {formatINR(dest.avg_budget_per_day)}/day
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Package Card ─────────────────────────────────────────────────────────────
function PackageCard({ pkg }) {
  const navigate = useNavigate()
  const discounted = pkg.discount_percent > 0
    ? Math.round(pkg.pricing.per_person * (1 - pkg.discount_percent / 100))
    : pkg.pricing.per_person
  return (
    <div
      onClick={() => navigate(`/packages/${pkg.slug}`)}
      className="card cursor-pointer group overflow-hidden hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative h-44 overflow-hidden">
        <ImageWithFallback
          src={pkg.thumbnail || pkg.photo_url}
          alt={pkg.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          fallbackPath="/images/misc/placeholder-package.jpg"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        {pkg.discount_percent > 0 && (
          <div className="absolute top-2 right-2 bg-secondary text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {pkg.discount_percent}% OFF
          </div>
        )}
        <div className="absolute bottom-2 left-2 flex gap-1 flex-wrap">
          {(pkg.themes||[]).slice(0,2).map(t=>(
            <span key={t} className="bg-white/80 text-dark text-xs px-1.5 py-0.5 rounded-full capitalize">{t}</span>
          ))}
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-dark text-sm line-clamp-1">{pkg.title}</h3>
        <p className="text-gray-500 text-xs mt-0.5">{pkg.duration.nights}N/{pkg.duration.days}D • {pkg.destination}</p>
        <div className="flex items-center justify-between mt-2">
          <StarRating rating={pkg.rating} showNumber size="sm" count={pkg.review_count} />
          <div className="text-right">
            {pkg.discount_percent > 0 && (
              <div className="text-gray-400 text-xs line-through">{formatINR(pkg.pricing.per_person)}</div>
            )}
            <div className="text-primary font-bold text-sm">
              {formatINR(discounted)} <span className="text-gray-400 font-normal text-xs">/person</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Home Component ──────────────────────────────────────────────────────
export default function Home() {
  const [activeTab, setActiveTab] = useState('flights')
  const [activeDestType, setActiveDestType] = useState('')
  const navigate = useNavigate()

  const { data: featuredDests, isLoading: loadingDests } = useQuery({
    queryKey: ['featured-destinations'],
    queryFn: async () => {
      const res = await api.get('/destinations/featured')
      return res.data.destinations || res.data
    },
    staleTime: 10 * 60 * 1000,
  })

  const { data: featuredPackages, isLoading: loadingPkgs } = useQuery({
    queryKey: ['featured-packages'],
    queryFn: async () => {
      const res = await api.get('/packages/featured')
      return res.data.packages || res.data
    },
    staleTime: 10 * 60 * 1000,
  })

  const filteredDests = featuredDests
    ? (activeDestType ? featuredDests.filter(d => d.type?.includes(activeDestType)) : featuredDests)
    : []

  return (
    <div className="min-h-screen">
      {/* ── HERO ─────────────────────────────────────────────────── */}
      <div className="relative min-h-[92vh] flex items-center overflow-hidden">
        {/* Background slider */}
        <div className="absolute inset-0 z-0">
          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop pagination={{ clickable: true }}
            className="h-full w-full"
          >
            {HERO_IMAGES.map((img, i) => (
              <SwiperSlide key={i}>
                <ImageWithFallback src={img} alt="" className="w-full h-full object-cover" loading={i === 0 ? "eager" : "lazy"} fallbackPath="/images/misc/placeholder-destination.jpg" />
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="absolute inset-0 hero-gradient z-10" />
        </div>

        {/* Hero content */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="text-center mb-8">
            <div className="inline-block bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-1.5 rounded-full mb-4 border border-white/30">
              🇮🇳 India's Most Trusted Travel Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4">
              Explore India,{' '}
              <span className="text-secondary">Your Way</span>
            </h1>
            <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto">
              Flights, Hotels, Packages, Trains & Buses — all in one place. Best prices guaranteed.
            </p>
          </div>

          {/* Search card */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-5 md:p-6 max-w-5xl mx-auto">
            {/* Tabs */}
            <div className="flex gap-1 mb-5 overflow-x-auto pb-1 -mx-1 px-1">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
            {/* Search forms */}
            {activeTab === 'flights'  && <FlightSearch />}
            {activeTab === 'hotels'   && <HotelSearch />}
            {activeTab === 'packages' && <PackageSearch />}
            {activeTab === 'trains'   && <TrainSearch />}
            {activeTab === 'buses'    && <BusSearch />}
          </div>

          {/* Quick stats */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-12 mt-8">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-white font-black text-2xl md:text-3xl">{s.value}</div>
                <div className="text-blue-200 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── OFFERS BANNER ─────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title">🔥 Hot Deals &amp; Offers</h2>
            <p className="section-subtitle">Limited-time offers — grab before they're gone!</p>
          </div>
          <button onClick={() => navigate('/offers')} className="text-primary text-sm font-semibold hover:underline flex items-center gap-1">
            View All <FaArrowRight className="text-xs" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFERS.map((o, i) => (
            <div
              key={i}
              onClick={() => navigate('/offers')}
              className={`bg-gradient-to-br ${o.bg} rounded-2xl p-5 cursor-pointer hover:scale-105 transition-transform duration-300 text-white relative overflow-hidden`}
            >
              <div className="text-5xl absolute right-3 top-3 opacity-20">{o.img}</div>
              <div className="relative z-10">
                <div className="text-3xl mb-1">{o.img}</div>
                <h3 className="font-bold text-base leading-snug">{o.title}</h3>
                <p className="text-white/80 text-xs mt-1 mb-3">{o.sub}</p>
                <div className="bg-white/20 border border-white/40 rounded-lg px-3 py-1.5 text-center">
                  <span className="text-xs font-medium">Use code: </span>
                  <span className="font-black tracking-wider text-sm">{o.code}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURED DESTINATIONS ─────────────────────────────────── */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div>
              <h2 className="section-title">🌍 Popular Destinations</h2>
              <p className="section-subtitle">Handpicked places for every kind of traveler</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {DEST_TYPES.map(dt => (
                <button
                  key={dt.value}
                  onClick={() => setActiveDestType(dt.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    activeDestType === dt.value
                      ? 'bg-primary text-white border-primary'
                      : 'border-gray-300 text-gray-600 hover:border-primary hover:text-primary'
                  }`}
                >
                  <span>{dt.icon}</span> {dt.label}
                </button>
              ))}
            </div>
          </div>

          {loadingDests ? (
            <LoadingSpinner />
          ) : filteredDests.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No destinations found</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredDests.slice(0, 8).map(dest => <DestCard key={dest._id} dest={dest} />)}
            </div>
          )}

          <div className="text-center mt-8">
            <button onClick={() => navigate('/destinations')} className="btn-outline px-8 inline-flex items-center gap-2">
              Explore All Destinations <FaArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* ── AI PLANNER BANNER ─────────────────────────────────────── */}
      <section className="py-12 bg-gradient-to-r from-primary via-blue-700 to-blue-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200')] opacity-10 bg-cover bg-center" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-white">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center text-2xl">
                  <FaRobot />
                </div>
                <span className="bg-accent text-white text-xs font-bold px-2 py-0.5 rounded-full">Powered by LM Travel AI</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-3">Plan Your Dream Trip with AI</h2>
              <p className="text-blue-200 text-base max-w-xl">
                Tell our AI planner your budget, interests, and dates — get a personalized day-by-day itinerary in seconds. No more hours of research!
              </p>
              <ul className="mt-4 space-y-1.5">
                {['Custom itinerary in 30 seconds', 'Budget estimations per day', 'Best time to visit recommendations', '24/7 AI travel chatbot'].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-blue-100">
                    <FaCheckCircle className="text-accent flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-shrink-0">
              <button
                onClick={() => navigate('/ai-planner')}
                className="bg-secondary hover:bg-orange-600 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all hover:scale-105 shadow-xl flex items-center gap-3"
              >
                <FaRobot className="text-2xl" />
                Try AI Planner — Free!
              </button>
              <p className="text-blue-300 text-xs text-center mt-2">No sign-up required to chat</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRENDING PACKAGES ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title">✈️ Trending Holiday Packages</h2>
            <p className="section-subtitle">Most loved packages by our travelers this season</p>
          </div>
          <button onClick={() => navigate('/packages')} className="text-primary text-sm font-semibold hover:underline flex items-center gap-1">
            View All <FaArrowRight className="text-xs" />
          </button>
        </div>
        {loadingPkgs ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {(featuredPackages || []).slice(0, 8).map(pkg => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      {/* ── WHY BOOK WITH US ─────────────────────────────────────── */}
      <section className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">Why Book With LM Travel Agency?</h2>
            <p className="section-subtitle">India's most trusted travel booking platform</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_US.map((w, i) => (
              <div key={i} className="text-center group">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                  {w.icon}
                </div>
                <h3 className="font-bold text-dark text-base mb-2">{w.title}</h3>
                <p className="text-gray-500 text-sm">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ───────────────────────────────────────────── */}
      <section className="bg-light py-12">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="text-4xl mb-3">📮</div>
          <h2 className="text-2xl font-bold text-dark mb-2">Get Exclusive Travel Deals</h2>
          <p className="text-gray-500 mb-6">Subscribe and be the first to know about flash sales, seasonal discounts, and curated travel tips.</p>
          <form onSubmit={e => { e.preventDefault(); }} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email address"
              className="input-field flex-1"
              required
            />
            <button type="submit" className="btn-primary whitespace-nowrap">
              Subscribe
            </button>
          </form>
          <p className="text-gray-400 text-xs mt-3">No spam, unsubscribe anytime. 100% free.</p>
        </div>
      </section>

      {/* Bottom padding for mobile nav */}
      <div className="h-16 md:hidden" />
    </div>
  )
}
