import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Fuse from 'fuse.js'
import {
  FaPlane, FaSearch, FaExchangeAlt, FaChevronDown, FaChevronUp,
  FaFilter, FaTimes, FaCheck, FaArrowRight, FaSuitcase, FaUtensils,
  FaWifi, FaFilm, FaClock, FaCalendarAlt, FaUserAlt, FaChair,
  FaInfoCircle, FaShieldAlt, FaStar, FaFireAlt, FaBolt, FaLeaf,
} from 'react-icons/fa'
import { MdAirlineSeatReclineNormal, MdLuggage } from 'react-icons/md'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { toast } from 'react-hot-toast'

// ─── AIRPORT DATA ─────────────────────────────────────────────────────────────
const AIRPORTS = [
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai', country: 'India' },
  { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bangalore', country: 'India' },
  { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', country: 'India' },
  { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India' },
  { code: 'CCU', name: 'Netaji Subhas Chandra Bose Intl', city: 'Kolkata', country: 'India' },
  { code: 'GOI', name: 'Goa International Airport', city: 'Goa', country: 'India' },
  { code: 'COK', name: 'Cochin International Airport', city: 'Kochi', country: 'India' },
  { code: 'JAI', name: 'Jaipur International Airport', city: 'Jaipur', country: 'India' },
  { code: 'AMD', name: 'Sardar Vallabhbhai Patel Intl', city: 'Ahmedabad', country: 'India' },
  { code: 'PNQ', name: 'Pune Airport', city: 'Pune', country: 'India' },
  { code: 'IXL', name: 'Kushok Bakula Rimpochhe Airport', city: 'Leh', country: 'India' },
  { code: 'IXZ', name: 'Veer Savarkar International Airport', city: 'Port Blair', country: 'India' },
  { code: 'IXC', name: 'Chandigarh Airport', city: 'Chandigarh', country: 'India' },
  { code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'UAE' },
  { code: 'SIN', name: 'Changi International Airport', city: 'Singapore', country: 'Singapore' },
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand' },
  { code: 'KTM', name: 'Tribhuvan International Airport', city: 'Kathmandu', country: 'Nepal' },
]

const fuse = new Fuse(AIRPORTS, { keys: ['code', 'name', 'city', 'country'], threshold: 0.3 })

const AIRLINE_COLORS = {
  '6E': { bg: '#005AFF', text: '#fff', name: 'IndiGo' },
  'AI': { bg: '#E31837', text: '#fff', name: 'Air India' },
  'SG': { bg: '#FF0000', text: '#fff', name: 'SpiceJet' },
  'QP': { bg: '#FF6600', text: '#fff', name: 'Akasa Air' },
  'EK': { bg: '#C69C6D', text: '#fff', name: 'Emirates' },
  'SQ': { bg: '#002B5B', text: '#fff', name: 'Singapore Airlines' },
  'TG': { bg: '#8A0021', text: '#fff', name: 'Thai Airways' },
}

// Today in local yyyy-mm-dd
const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ─── AIRPORT DROPDOWN ─────────────────────────────────────────────────────────
function AirportDropdown({ value, onChange, placeholder, exclude, className }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const results = useMemo(() => {
    if (!query) return AIRPORTS.filter(a => a.code !== exclude)
    return fuse.search(query).map(r => r.item).filter(a => a.code !== exclude)
  }, [query, exclude])

  const selected = AIRPORTS.find(a => a.code === value)

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button"
        onClick={() => { setOpen(true); setTimeout(() => ref.current?.querySelector('input')?.focus(), 50) }}
        className="w-full text-left bg-white border-2 border-gray-200 rounded-xl px-4 py-3 hover:border-blue-400 transition-colors focus:outline-none"
      >
        {selected ? (
          <div>
            <div className="text-2xl font-black text-gray-900 leading-none">{selected.code}</div>
            <div className="text-xs text-gray-500 truncate">{selected.city}, {selected.name.slice(0, 28)}...</div>
          </div>
        ) : (
          <div className="text-gray-400 py-2">{placeholder}</div>
        )}
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden max-h-80 flex flex-col">
          <div className="p-3 border-b">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input autoFocus className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                placeholder="Search city or airport"
                value={query} onChange={e => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-y-auto">
            {!query && <div className="px-4 pt-3 pb-1 text-xs font-bold text-gray-400 uppercase tracking-widest">Popular Airports</div>}
            {results.slice(0, 10).map(a => (
              <button key={a.code} type="button"
                onClick={() => { onChange(a.code, a.city); setOpen(false); setQuery('') }}
                className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors flex items-center gap-3"
              >
                <div className="w-12 text-center">
                  <div className="text-sm font-black text-blue-600">{a.code}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-800">{a.city}</div>
                  <div className="text-xs text-gray-400">{a.name}</div>
                </div>
                {a.country !== 'India' && (
                  <span className="ml-auto text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-semibold">Intl</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── TRAVELERS DROPDOWN ───────────────────────────────────────────────────────
function TravelersPanel({ adults, setAdults, children, setChildren, infants, setInfants, cabinClass, setCabinClass }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const total = adults + children + infants
  const classes = ['Economy', 'Premium Economy', 'Business', 'First Class']

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const Counter = ({ label, sub, val, set, min = 0, max = 9 }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <div className="font-semibold text-gray-800 text-sm">{label}</div>
        <div className="text-xs text-gray-400">{sub}</div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => set(Math.max(min, val - 1))}
          className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-600 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-30"
          disabled={val <= min}
        >−</button>
        <span className="w-4 text-center font-bold">{val}</span>
        <button type="button" onClick={() => set(Math.min(max, val + 1))}
          className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-600 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-30"
          disabled={val >= max || total >= 9}
        >+</button>
      </div>
    </div>
  )

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen(!open)}
        className="w-full text-left bg-white border-2 border-gray-200 rounded-xl px-4 py-3 hover:border-blue-400 transition-colors flex items-center justify-between"
      >
        <div>
          <div className="text-sm font-bold text-gray-800">{total} Traveller{total !== 1 ? 's' : ''}</div>
          <div className="text-xs text-gray-400">{cabinClass}</div>
        </div>
        <FaChevronDown className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 top-full right-0 mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 w-80 p-4">
          <Counter label="Adults" sub="12+ years" val={adults} set={setAdults} min={1} max={9} />
          <Counter label="Children" sub="2–12 years" val={children} set={setChildren} max={6} />
          <Counter label="Infants" sub="Under 2 years" val={infants} set={setInfants} max={adults} />
          <div className="mt-3">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Cabin Class</div>
            {classes.map(c => (
              <label key={c} className="flex items-center gap-2 py-1.5 cursor-pointer">
                <input type="radio" name="cabin" value={c} checked={cabinClass === c} onChange={() => setCabinClass(c)} className="accent-blue-600" />
                <span className="text-sm text-gray-700">{c}</span>
              </label>
            ))}
          </div>
          <button type="button" onClick={() => setOpen(false)}
            className="mt-3 w-full bg-blue-600 text-white font-bold py-2 rounded-xl hover:bg-blue-700 transition">
            Done
          </button>
        </div>
      )}
    </div>
  )
}

// ─── FLIGHT CARD ─────────────────────────────────────────────────────────────
function FlightCard({ flight, onBook, adults, isFirst, isCheapest, isFastest }) {
  const [expanded, setExpanded] = useState(false)
  const airline = AIRLINE_COLORS[flight.airline_code] || { bg: '#003580', text: '#fff' }
  const cheapestFare = flight.classes?.[0]
  const totalPrice = cheapestFare ? cheapestFare.price * adults : 0
  const seatsLeft = cheapestFare?.seats_available
  const viewersCount = Math.floor(Math.random() * 9) + 7

  return (
    <div className={`bg-white rounded-2xl shadow-sm border-2 transition-all duration-200 hover:shadow-md ${expanded ? 'border-blue-300' : 'border-gray-100 hover:border-gray-200'}`}>
      {/* Badges row */}
      <div className="flex gap-2 px-5 pt-3">
        {isCheapest && <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">CHEAPEST</span>}
        {isFastest && <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">FASTEST</span>}
        {cheapestFare?.refundable && <span className="bg-teal-100 text-teal-700 text-xs font-bold px-2 py-0.5 rounded-full">REFUNDABLE</span>}
        {seatsLeft < 6 && <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">Only {seatsLeft} seats left!</span>}
      </div>

      <div className="p-5">
        {/* Main row */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          {/* Airline */}
          <div className="flex items-center gap-3 md:w-40 flex-shrink-0">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black"
              style={{ background: airline.bg, color: airline.text }}>
              {flight.airline_code}
            </div>
            <div>
              <div className="font-bold text-sm text-gray-900">{flight.airline}</div>
              <div className="text-xs text-gray-400">{flight.flight_no}</div>
              {flight.status === 'On Time' ? (
                <div className="text-xs text-green-600 font-semibold">● On Time</div>
              ) : (
                <div className="text-xs text-amber-500 font-semibold">⚠ {flight.status}</div>
              )}
            </div>
          </div>

          {/* Flight path */}
          <div className="flex-1 flex items-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-black text-gray-900">{flight.departure_time}</div>
              <div className="text-sm font-bold text-gray-600">{flight.from_code}</div>
              <div className="text-xs text-gray-400">{flight.terminal_departure ? `Terminal ${flight.terminal_departure}` : flight.from_city}</div>
            </div>
            <div className="flex-1 flex flex-col items-center px-2 min-w-[80px]">
              <div className="text-xs text-gray-400 font-medium mb-1">{flight.duration}</div>
              <div className="w-full flex items-center gap-1">
                <div className="w-2 h-2 rounded-full border-2 border-blue-500 bg-white" />
                <div className="flex-1 border-t-2 border-dashed border-gray-300" />
                {flight.stops > 0 && (
                  <>
                    <div className="w-2 h-2 rounded-full bg-orange-400" />
                    <div className="flex-1 border-t-2 border-dashed border-gray-300" />
                  </>
                )}
                <FaPlane className="text-blue-500 text-sm" />
              </div>
              {flight.stops === 0 ? (
                <div className="text-xs text-green-600 font-bold mt-1">Non Stop</div>
              ) : (
                <div className="text-xs text-orange-500 font-bold mt-1">1 Stop</div>
              )}
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-gray-900">{flight.arrival_time}</div>
              <div className="text-sm font-bold text-gray-600">{flight.to_code}</div>
              <div className="text-xs text-gray-400">{flight.terminal_arrival ? `Terminal ${flight.terminal_arrival}` : flight.to_city}</div>
            </div>
          </div>

          {/* Price + Book */}
          <div className="flex flex-col items-end gap-2 md:w-44 flex-shrink-0">
            <div className="text-right">
              <div className="text-2xl font-black text-blue-600">{formatINR(cheapestFare?.price)}</div>
              <div className="text-xs text-gray-400">per adult</div>
              {adults > 1 && <div className="text-xs text-gray-500">{formatINR(totalPrice)} total</div>}
            </div>
            <button onClick={() => setExpanded(!expanded)}
              className="w-full border-2 border-blue-600 text-blue-600 font-bold rounded-xl py-2 text-sm hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center gap-1">
              VIEW FARES {expanded ? <FaChevronUp /> : <FaChevronDown />}
            </button>
          </div>
        </div>

        {/* Baggage info */}
        <div className="flex gap-4 mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <MdLuggage className="text-blue-400" />{cheapestFare?.baggage_cabin} cabin
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <FaSuitcase className="text-gray-400" />{cheapestFare?.baggage_checkin} check-in
          </span>
          <span className={`text-xs flex items-center gap-1 ${cheapestFare?.meal_included ? 'text-green-600' : 'text-gray-400'}`}>
            <FaUtensils />{cheapestFare?.meal_included ? 'Meal Incl.' : 'No Meal'}
          </span>
          {seatsLeft && seatsLeft <= 9 && (
            <span className="ml-auto text-xs text-gray-400 flex items-center gap-1">
              <FaUserAlt className="text-gray-300" />{viewersCount} people viewing
            </span>
          )}
        </div>

        {flight.stop_info && (
          <div className="mt-2 text-xs text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg">
            ⚠️ Layover: {flight.stop_info}
          </div>
        )}
      </div>

      {/* Fare Expansion */}
      {expanded && (
        <div className="border-t-2 border-blue-100 bg-blue-50 p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {flight.classes?.map((cls, i) => (
              <div key={i} className="bg-white rounded-xl border-2 border-gray-200 hover:border-blue-400 transition-colors p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-black text-gray-900">{cls.fare_name || cls.class_type}</div>
                    <div className="text-xs text-gray-400">{cls.class_type}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-blue-600">{formatINR(cls.price)}</div>
                    <div className="text-xs text-gray-400">per adult</div>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <MdLuggage className="text-blue-400" />{cls.baggage_cabin} cabin + {cls.baggage_checkin} check-in
                  </div>
                  <div className="flex items-center gap-2">
                    <FaUtensils className={cls.meal_included ? 'text-green-500' : 'text-gray-300'} />
                    {cls.meal_included ? 'Meal included' : 'No meal'}
                  </div>
                  <div className="flex items-center gap-2">
                    <FaTimes className={cls.refundable ? 'hidden' : 'text-red-400'} />
                    <FaCheck className={cls.refundable ? 'text-green-500' : 'hidden'} />
                    {cls.refundable ? 'Refundable' : 'Non-refundable'}
                  </div>
                  {cls.cancellation_fee === 0 ? (
                    <div className="text-green-600 font-semibold">Free cancellation</div>
                  ) : (
                    <div>Cancel fee: {formatINR(cls.cancellation_fee)}</div>
                  )}
                </div>
                <button onClick={() => { onBook(flight, cls); setExpanded(false) }}
                  className="mt-3 w-full bg-blue-600 text-white font-bold py-2 rounded-xl hover:bg-blue-700 text-sm transition">
                  SELECT
                </button>
                {cls.seats_available <= 5 && (
                  <div className="text-center text-xs text-red-500 font-bold mt-1">{cls.seats_available} seats at this price</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── FARE CALENDAR ────────────────────────────────────────────────────────────
function FareCalendar({ baseDate, onDateSelect, cheapestPrice }) {
  const days = useMemo(() => {
    const arr = []
    const d = new Date(baseDate)
    d.setDate(d.getDate() - 3)
    for (let i = 0; i < 7; i++) {
      const current = new Date(d)
      current.setDate(d.getDate() + i)
      const price = Math.round(cheapestPrice * (0.85 + Math.random() * 0.35))
      arr.push({ date: current, price })
      d.setDate(d.getDate())
    }
    return arr
  }, [baseDate, cheapestPrice])

  const minPrice = Math.min(...days.map(d => d.price))

  return (
    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
      {days.map((d, i) => {
        const isSelected = i === 3
        const isCheapest = d.price === minPrice
        const dayStr = d.date.toLocaleDateString('en-IN', { weekday: 'short' })
        const dateStr = d.date.getDate()
        return (
          <button key={i} type="button"
            onClick={() => onDateSelect(new Date(d.date.getTime() - d.date.getTimezoneOffset() * 60000).toISOString().split('T')[0])}
            className={`flex-shrink-0 w-20 py-2 px-2 rounded-xl text-center transition-all ${isSelected ? 'bg-blue-600 text-white' : isCheapest ? 'bg-green-50 border border-green-300' : 'bg-white border border-gray-200 hover:border-blue-300'}`}
          >
            <div className={`text-xs font-semibold ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>{dayStr}</div>
            <div className={`text-sm font-black ${isSelected ? 'text-white' : 'text-gray-800'}`}>{dateStr}</div>
            <div className={`text-xs font-bold ${isSelected ? 'text-blue-200' : isCheapest ? 'text-green-600' : 'text-gray-500'}`}>
              {formatINR(d.price)}
            </div>
          </button>
        )
      })}
    </div>
  )
}

// ─── SKELETON LOADING ─────────────────────────────────────────────────────────
function SearchSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
          <div className="flex gap-4 items-center">
            <div className="w-12 h-12 bg-gray-200 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-2/3" />
              <div className="h-3 bg-gray-100 rounded w-1/3" />
            </div>
            <div className="text-right space-y-2">
              <div className="h-6 bg-gray-200 rounded w-24" />
              <div className="h-8 bg-gray-100 rounded w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Flights() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  // Search state
  const [tripType, setTripType] = useState('one-way')
  const [fromCode, setFromCode] = useState(searchParams.get('from') || '')
  const [fromCity, setFromCity] = useState('')
  const [toCode, setToCode] = useState(searchParams.get('to') || '')
  const [toCity, setToCity] = useState('')
  const [date, setDate] = useState(searchParams.get('date') || todayStr())
  const [returnDate, setReturnDate] = useState('')
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [infants, setInfants] = useState(0)
  const [cabinClass, setCabinClass] = useState('Economy')
  const [hasSearched, setHasSearched] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  // Filter/sort state
  const [sortBy, setSortBy] = useState('cheapest')
  const [filterStops, setFilterStops] = useState([])
  const [filterAirlines, setFilterAirlines] = useState([])
  const [maxPrice, setMaxPrice] = useState('')
  const [departureSlot, setDepartureSlot] = useState('')
  const [filterRefundable, setFilterRefundable] = useState(false)

  // Fetch
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['flights', fromCode, toCode, date],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (fromCode) params.set('from', fromCode)
      if (toCode) params.set('to', toCode)
      const res = await api.get(`/flights?${params}`)
      return res.data.flights || res.data || []
    },
    enabled: false,
    staleTime: 5 * 60 * 1000,
  })

  const handleSearch = async (e) => {
    e && e.preventDefault()
    if (!fromCode || !toCode) { toast.error('Please select departure and destination airports'); return }
    if (fromCode === toCode) { toast.error('Departure and destination cannot be the same'); return }
    setIsSearching(true)
    await new Promise(r => setTimeout(r, 1500))
    await refetch()
    setHasSearched(true)
    setIsSearching(false)
  }

  const swap = () => {
    const tc = fromCode, tt = fromCity
    setFromCode(toCode); setFromCity(toCity)
    setToCode(tc); setToCity(tt)
  }

  // Determine today / isToday for flight time filtering
  const nowDate = new Date()
  const isToday = date === todayStr()
  const currentMinutes = nowDate.getHours() * 60 + nowDate.getMinutes()

  // Filter + sort flights client-side
  const displayedFlights = useMemo(() => {
    if (!data) return []
    let list = data.filter(f => {
      // Past flight check for today
      if (isToday) {
        const m = f.departure_time?.match(/(\d{1,2}):(\d{2})/)
        if (m) {
          const depMin = parseInt(m[1]) * 60 + parseInt(m[2])
          if (depMin <= currentMinutes) return false
        }
      }
      // Stops filter
      if (filterStops.length > 0 && !filterStops.includes(f.stops)) return false
      // Airlines filter
      if (filterAirlines.length > 0 && !filterAirlines.includes(f.airline_code)) return false
      // Max price
      if (maxPrice && f.classes?.[0]?.price > Number(maxPrice)) return false
      // Departure slot
      if (departureSlot) {
        const hr = parseInt(f.departure_time?.split(':')[0] || '0')
        if (departureSlot === 'early' && !(hr >= 0 && hr < 6)) return false
        if (departureSlot === 'morning' && !(hr >= 6 && hr < 12)) return false
        if (departureSlot === 'afternoon' && !(hr >= 12 && hr < 18)) return false
        if (departureSlot === 'evening' && !(hr >= 18)) return false
      }
      // Refundable
      if (filterRefundable && !f.classes?.[0]?.refundable) return false
      return true
    })

    const getPrice = f => f.classes?.[0]?.price || 0
    if (sortBy === 'cheapest') list.sort((a, b) => getPrice(a) - getPrice(b))
    else if (sortBy === 'fastest') list.sort((a, b) => (a.duration_minutes || 0) - (b.duration_minutes || 0))
    else if (sortBy === 'earliest') list.sort((a, b) => a.departure_time?.localeCompare(b.departure_time || ''))
    else if (sortBy === 'latest') list.sort((a, b) => b.departure_time?.localeCompare(a.departure_time || ''))

    return list
  }, [data, sortBy, filterStops, filterAirlines, maxPrice, departureSlot, filterRefundable, isToday, currentMinutes])

  const cheapestPrice = displayedFlights.length > 0 ? Math.min(...displayedFlights.map(f => f.classes?.[0]?.price || 99999)) : 5000

  // Available airlines in results
  const availableAirlines = useMemo(() => {
    if (!data) return []
    const seen = {}
    data.forEach(f => {
      if (!seen[f.airline_code]) seen[f.airline_code] = { code: f.airline_code, name: f.airline, count: 0 }
      seen[f.airline_code].count++
    })
    return Object.values(seen)
  }, [data])

  const toggleStop = (s) => setFilterStops(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  const toggleAirline = (a) => setFilterAirlines(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])

  const handleBook = (flight, cls) => {
    navigate(`/booking/flight/${flight._id}`, { state: { flight, classData: cls, date, travelers: adults + children, adults, children, infants, cabinClass } })
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* ── SEARCH FORM ── */}
      <div className="bg-gradient-to-br from-blue-700 to-blue-900 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Trip type tabs */}
          <div className="flex gap-2 mb-6">
            {[['one-way', 'One Way'], ['round-trip', 'Round Trip'], ['multi-city', 'Multi City']].map(([v, l]) => (
              <button key={v} type="button" onClick={() => setTripType(v)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${tripType === v ? 'bg-white text-blue-700 shadow' : 'text-blue-200 hover:text-white border border-blue-500'}`}>
                {l}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch}>
            <div className="bg-white rounded-2xl p-4 shadow-xl">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                {/* FROM */}
                <div className="md:col-span-3">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">From</div>
                  <AirportDropdown value={fromCode} onChange={(c, city) => { setFromCode(c); setFromCity(city) }}
                    placeholder="Departure City" exclude={toCode} />
                </div>

                {/* SWAP */}
                <div className="md:col-span-1 flex items-center justify-center pt-6">
                  <button type="button" onClick={swap}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-600 hover:rotate-180 transition-all duration-300">
                    <FaExchangeAlt />
                  </button>
                </div>

                {/* TO */}
                <div className="md:col-span-3">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">To</div>
                  <AirportDropdown value={toCode} onChange={(c, city) => { setToCode(c); setToCity(city) }}
                    placeholder="Destination City" exclude={fromCode} />
                </div>

                {/* DATE */}
                <div className="md:col-span-2">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Departure</div>
                  <div className="relative">
                    <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10 pointer-events-none" />
                    <input type="date" value={date} onChange={e => setDate(e.target.value)}
                      min={todayStr()} required
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-blue-400 focus:border-blue-500 focus:outline-none transition-colors" />
                  </div>
                </div>

                {/* RETURN DATE (Round trip) */}
                {tripType === 'round-trip' && (
                  <div className="md:col-span-2">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Return</div>
                    <div className="relative">
                      <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10 pointer-events-none" />
                      <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)}
                        min={date || todayStr()}
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-blue-400 focus:border-blue-500 focus:outline-none transition-colors" />
                    </div>
                  </div>
                )}

                {/* TRAVELERS */}
                <div className={tripType === 'round-trip' ? 'md:col-span-12 md:grid md:grid-cols-12 md:gap-3' : 'md:col-span-3'}>
                  {tripType !== 'round-trip' && (
                    <div>
                      <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Travellers & Class</div>
                      <TravelersPanel adults={adults} setAdults={setAdults} children={children} setChildren={setChildren}
                        infants={infants} setInfants={setInfants} cabinClass={cabinClass} setCabinClass={setCabinClass} />
                    </div>
                  )}
                  {tripType === 'round-trip' && (
                    <>
                      <div className="md:col-span-3">
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Travellers & Class</div>
                        <TravelersPanel adults={adults} setAdults={setAdults} children={children} setChildren={setChildren}
                          infants={infants} setInfants={setInfants} cabinClass={cabinClass} setCabinClass={setCabinClass} />
                      </div>
                      <div className="md:col-span-9 flex items-end">
                        <button type="submit"
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-8 rounded-xl text-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-500/30">
                          <FaSearch /> SEARCH FLIGHTS
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* SEARCH BUTTON (one-way) */}
                {tripType !== 'round-trip' && (
                  <div className="md:col-span-12">
                    <button type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-8 rounded-xl text-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-500/30">
                      <FaSearch /> SEARCH FLIGHTS
                    </button>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* ── LOADING STATE ── */}
      {isSearching && (
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center mb-6">
            <div className="text-lg font-bold text-gray-700 animate-pulse">✈️ Searching 200+ airlines for best prices...</div>
            <div className="text-sm text-gray-400 mt-1">Finding the cheapest fares for {fromCode} → {toCode}</div>
          </div>
          <SearchSkeleton />
        </div>
      )}

      {/* ── RESULTS ── */}
      {!isSearching && hasSearched && (
        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Sticky top summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-5 py-3 mb-4 flex flex-wrap items-center gap-3 sticky top-16 z-30">
            <div className="flex items-center gap-2 font-bold text-gray-800">
              <span className="text-blue-600">{fromCode}</span>
              <FaArrowRight className="text-gray-400 text-sm" />
              <span className="text-blue-600">{toCode}</span>
              <span className="text-gray-300 mx-1">|</span>
              <span className="text-sm text-gray-500">{new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span className="text-gray-300 mx-1">|</span>
              <span className="text-sm text-gray-500">{adults + children} Traveller{adults + children > 1 ? 's' : ''}, {cabinClass}</span>
            </div>
            <button onClick={() => setHasSearched(false)} className="ml-auto text-sm text-blue-600 font-semibold hover:underline">
              Modify Search
            </button>
          </div>

          {/* Fare Calendar */}
          {displayedFlights.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Fare Calendar — click to see fares</div>
              <FareCalendar baseDate={date} onDateSelect={setDate} cheapestPrice={cheapestPrice} />
            </div>
          )}

          <div className="flex gap-6">
            {/* ── LEFT FILTER PANEL ── */}
            <div className="hidden lg:block w-64 flex-shrink-0">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sticky top-36">
                <div className="flex items-center justify-between mb-4">
                  <div className="font-bold text-gray-800 flex items-center gap-2"><FaFilter className="text-blue-500" /> Filters</div>
                  <button onClick={() => { setFilterStops([]); setFilterAirlines([]); setMaxPrice(''); setDepartureSlot(''); setFilterRefundable(false) }}
                    className="text-xs text-blue-600 hover:underline font-semibold">Reset All</button>
                </div>

                {/* Stops */}
                <div className="mb-5">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Stops</div>
                  {[[0, 'Non Stop'], [1, '1 Stop'], [2, '2+ Stops']].map(([v, l]) => (
                    <label key={v} className="flex items-center gap-2 py-1 cursor-pointer">
                      <input type="checkbox" className="accent-blue-600" checked={filterStops.includes(v)} onChange={() => toggleStop(v)} />
                      <span className="text-sm text-gray-600">{l}</span>
                    </label>
                  ))}
                </div>

                {/* Airlines */}
                {availableAirlines.length > 0 && (
                  <div className="mb-5">
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Airlines</div>
                    {availableAirlines.map(a => (
                      <label key={a.code} className="flex items-center gap-2 py-1 cursor-pointer">
                        <input type="checkbox" className="accent-blue-600" checked={filterAirlines.includes(a.code)} onChange={() => toggleAirline(a.code)} />
                        <span className="text-sm text-gray-600">{a.name}</span>
                        <span className="ml-auto text-xs text-gray-400">({a.count})</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* Price */}
                <div className="mb-5">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Max Price</div>
                  <input type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="e.g. 10000"
                    value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                  {maxPrice && <div className="text-xs text-blue-600 mt-1">Up to {formatINR(maxPrice)}</div>}
                </div>

                {/* Departure slots */}
                <div className="mb-5">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Departure Time</div>
                  <div className="grid grid-cols-2 gap-2">
                    {[['early', '🌅 Early\n12AM–6AM'], ['morning', '☀️ Morning\n6AM–12PM'], ['afternoon', '🌤 Noon\n12PM–6PM'], ['evening', '🌙 Evening\n6PM–12AM']].map(([v, l]) => (
                      <button key={v} type="button" onClick={() => setDepartureSlot(departureSlot === v ? '' : v)}
                        className={`text-xs p-2 rounded-lg border text-center whitespace-pre transition-colors ${departureSlot === v ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' : 'border-gray-200 hover:border-blue-300'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Refundable */}
                <div>
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Fare Type</div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="accent-blue-600" checked={filterRefundable} onChange={e => setFilterRefundable(e.target.checked)} />
                    <span className="text-sm text-gray-600">Refundable only</span>
                  </label>
                </div>
              </div>
            </div>

            {/* ── RESULTS AREA ── */}
            <div className="flex-1">
              {/* Sort tabs */}
              <div className="flex gap-2 mb-4 flex-wrap">
                <div className="text-sm text-gray-500 self-center mr-2 font-medium">
                  {displayedFlights.length} flight{displayedFlights.length !== 1 ? 's' : ''} found
                </div>
                {[['cheapest', 'Cheapest'], ['fastest', 'Fastest'], ['earliest', 'Earliest Dep.'], ['latest', 'Latest Dep.']].map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setSortBy(v)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all ${sortBy === v ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
                    {l}
                  </button>
                ))}
              </div>

              {isLoading ? (
                <SearchSkeleton />
              ) : displayedFlights.length === 0 ? (
                <div className="bg-white rounded-2xl p-16 text-center border border-gray-100">
                  <div className="text-6xl mb-4">✈️</div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">No Flights Found</h3>
                  <p className="text-gray-400 text-sm">Try different dates or airports — or check tomorrow!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedFlights.map((f, i) => (
                    <FlightCard
                      key={f._id}
                      flight={f}
                      adults={adults}
                      onBook={handleBook}
                      isFirst={i === 0}
                      isCheapest={f.classes?.[0]?.price === cheapestPrice}
                      isFastest={f.duration_minutes === Math.min(...displayedFlights.map(x => x.duration_minutes || 9999))}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Welcome state */}
      {!isSearching && !hasSearched && (
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <div className="text-6xl mb-4">✈️</div>
          <h2 className="text-2xl font-black text-gray-800 mb-2">Search Flights</h2>
          <p className="text-gray-400">Enter your departure and destination to find the best fares</p>
        </div>
      )}

      <div className="h-16 md:hidden" />
    </div>
  )
}
