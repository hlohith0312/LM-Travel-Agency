import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import {
  FaUser, FaEnvelope, FaPhone, FaCheckCircle, FaLock, FaCreditCard,
  FaWallet, FaShieldAlt, FaPlane, FaClock, FaSuitcase, FaUtensils,
  FaArrowRight, FaChevronRight, FaInfoCircle, FaCheck, FaTimes,
} from 'react-icons/fa'
import { MdLuggage } from 'react-icons/md'
import toast from 'react-hot-toast'
import PromoCodeInput from '../components/booking/PromoCodeInput'

// ─── PROGRESS STEPS ───────────────────────────────────────────────────────────
function ProgressBar({ step, type }) {
  const steps = type === 'flight'
    ? ['Review', 'Traveler Details', 'Extras', 'Payment']
    : ['Traveler Details', 'Payment']
  return (
    <div className="flex items-center max-w-3xl mx-auto mb-8">
      {steps.map((label, i) => {
        const num = i + 1
        const active = step === num
        const done = step > num
        return (
          <div key={num} className="flex items-center flex-1">
            <div className={`flex flex-col items-center ${i > 0 ? 'flex-1' : ''}`}>
              {i > 0 && (
                <div className={`h-0.5 w-full mb-4 ${done ? 'bg-blue-500' : 'bg-gray-200'}`} style={{ marginTop: '-20px', zIndex: 0 }} />
              )}
              <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${done ? 'bg-blue-500 border-blue-500 text-white' : active ? 'bg-white border-blue-500 text-blue-600' : 'bg-white border-gray-300 text-gray-400'}`}>
                {done ? <FaCheck className="text-xs" /> : num}
              </div>
              <span className={`text-xs font-semibold mt-1 whitespace-nowrap ${active ? 'text-blue-600' : done ? 'text-blue-400' : 'text-gray-400'}`}>{label}</span>
            </div>
            {i < steps.length - 1 && i === 0 && type === 'flight' && (
              <div className={`flex-1 h-0.5 mx-2 mt-[-10px] ${step > 1 ? 'bg-blue-500' : 'bg-gray-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── COUNTDOWN TIMER ─────────────────────────────────────────────────────────
function CountdownTimer({ seconds, label }) {
  const [sec, setSec] = useState(seconds)
  useEffect(() => {
    if (sec <= 0) return
    const t = setInterval(() => setSec(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [])
  const mins = Math.floor(sec / 60)
  const s = sec % 60
  return (
    <div className={`flex items-center gap-2 text-sm font-bold ${sec < 120 ? 'text-red-500 animate-pulse' : 'text-orange-500'}`}>
      <FaClock />
      {label}: {mins}:{String(s).padStart(2, '0')}
    </div>
  )
}

// ─── POST PAYMENT ANIMATION ─────────────────────────────────────────────────
function PaymentAnimation({ airline, email, onDone }) {
  const steps = [
    `Confirming seats with ${airline}...`,
    'Generating your Booking ID...',
    `Sending confirmation to ${email}...`,
  ]
  const [current, setCurrent] = useState(0)
  const [done, setDone] = useState([])

  useEffect(() => {
    if (current >= steps.length) { onDone(); return }
    const t = setTimeout(() => {
      setDone(prev => [...prev, current])
      setCurrent(prev => prev + 1)
    }, 900)
    return () => clearTimeout(t)
  }, [current])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-8" />
      <h2 className="text-xl font-black text-gray-800 mb-6">Processing your booking...</h2>
      <div className="space-y-4 w-72">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 transition-all ${i <= current ? 'opacity-100' : 'opacity-30'}`}>
            {done.includes(i) ? (
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                <FaCheck className="text-white text-xs" />
              </div>
            ) : i === current ? (
              <div className="w-6 h-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin flex-shrink-0" />
            ) : (
              <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex-shrink-0" />
            )}
            <span className={`text-sm ${done.includes(i) ? 'text-green-600 font-semibold' : 'text-gray-600'}`}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── MAIN BOOKING COMPONENT ───────────────────────────────────────────────────
export default function Booking() {
  const { type, id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const bookingData = location.state

  const isFlight = type === 'flight'

  // Steps: flight = 1,2,3,4 | others = 1,2
  const [step, setStep] = useState(isFlight ? 1 : 1)
  const [loading, setLoading] = useState(false)
  const [showAnimation, setShowAnimation] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  // Traveler state
  const count = bookingData?.travelers || bookingData?.adults || bookingData?.guests || 1
  const [travelers, setTravelers] = useState([])
  const [contactInfo, setContactInfo] = useState({ email: user?.email || '', phone: user?.phone || '' })
  const [paymentMethod, setPaymentMethod] = useState('UPI')

  // Promo Code State
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [appliedCoupon, setAppliedCoupon] = useState('')

  // Extras (flight only)
  const [selectedMeal, setSelectedMeal] = useState('none')
  const [addInsurance, setAddInsurance] = useState(false)
  const [selectedSeat, setSelectedSeat] = useState(null)

  useEffect(() => {
    if (!bookingData) { toast.error('Invalid booking session'); navigate('/'); return }
    const init = Array.from({ length: count }).map((_, i) => ({
      title: 'Mr',
      first_name: i === 0 && user ? user.name.split(' ')[0] : '',
      last_name: i === 0 && user && user.name.includes(' ') ? user.name.split(' ').slice(1).join(' ') : '',
      age: '',
      gender: 'Male'
    }))
    setTravelers(init)
  }, [bookingData, count, user, navigate])

  const handleTravelerChange = (idx, field, val) => {
    const u = [...travelers]; u[idx][field] = val; setTravelers(u)
  }

  // ── PRICING ──
  const extrasTotal = () => {
    let e = 0
    if (selectedMeal !== 'none') e += 350 * count
    if (addInsurance) e += 199 * count
    if (selectedSeat) e += 200 * count
    return e
  }

  const getPricing = () => {
    let base = 0, taxes = 0
    const convenience = 149

    if (type === 'hotel') {
      base = (bookingData.room?.price_per_night || 0) * (bookingData.nights || 1) * count
      taxes = Math.round(base * 0.18)
    } else if (type === 'flight') {
      base = (bookingData.classData?.price || 0) * count
      taxes = Math.round(base * 0.05)
    } else if (type === 'package') {
      base = bookingData.totalAmount || 0
      taxes = Math.round(base * 0.05)
    } else if (type === 'bus' || type === 'train') {
      base = (bookingData.price || 0) * count
      taxes = Math.round(base * 0.05)
    }

    const extras = extrasTotal()
    const original_total = base + taxes + extras + convenience
    const total = Math.max(0, original_total - couponDiscount)
    return { base_fare: base, taxes, gst: taxes, extras, convenience_fee: convenience, original_total, total, discount: couponDiscount }
  }

  const handleValidateTravelers = (e) => {
    e.preventDefault()
    const bad = travelers.some(t => !t.first_name || !t.last_name || !t.age)
    if (bad) return toast.error('Please fill in all traveler details')
    if (!contactInfo.email || !contactInfo.phone) return toast.error('Please enter contact details')
    setStep(isFlight ? 3 : 2)
    window.scrollTo(0, 0)
  }

  const processBooking = async () => {
    if (!token) { toast.error('Please login to book'); navigate('/login'); return }
    setLoading(true)
    try {
      const pricing = getPricing()
      const payload = {
        booking_type: type,
        item_id: id,
        item_snapshot: {
          name: bookingData.itemName ? bookingData.itemName : (bookingData.flight?.airline
            ? `${bookingData.flight?.airline} ${bookingData.flight?.flight_no}`
            : (bookingData.hotel?.name || bookingData.pkg?.title || bookingData.train?.train_name || bookingData.bus?.operator || 'Booking')),
          airline: bookingData.flight?.airline,
          flight_no: bookingData.flight?.flight_no,
          from_code: bookingData.flight?.from_code,
          to_code: bookingData.flight?.to_code,
          departure_time: bookingData.flight?.departure_time,
          arrival_time: bookingData.flight?.arrival_time,
          duration: bookingData.flight?.duration,
          class_type: bookingData.classData?.class_type,
          fare_name: bookingData.classData?.fare_name,
          meal: selectedMeal,
          seat: selectedSeat,
          insurance: addInsurance,
          terminal_dep: bookingData.flight?.terminal_departure,
          terminal_arr: bookingData.flight?.terminal_arrival,
          baggage_cabin: bookingData.classData?.baggage_cabin,
          baggage_checkin: bookingData.classData?.baggage_checkin,
        },
        travelers,
        contact: contactInfo,
        travel_date: bookingData.date ? new Date(bookingData.date) : new Date(),
        check_in: bookingData.checkin,
        check_out: bookingData.checkout,
        nights: bookingData.nights,
        room_type: bookingData.room?.name,
        class_type: bookingData.classData?.class_type || bookingData.classData?.fare_name,
        pricing,
        payment: { method: paymentMethod },
        coupon_code: appliedCoupon
      }

      if (isFlight) {
        setShowAnimation(true)
        const res = await api.post('/bookings', payload)
        setConfirmedBooking(res.data.booking)
      } else {
        const res = await api.post('/bookings', payload)
        if (res.data.booking) { setConfirmedBooking(res.data.booking); setStep(99); window.scrollTo(0, 0) }
      }
    } catch (err) {
      setShowAnimation(false)
      toast.error(err.response?.data?.error || 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!bookingData) return null

  const pricing = getPricing()
  const flight = bookingData.flight
  const classData = bookingData.classData

  // After animation finishes
  if (showAnimation && confirmedBooking) {
    return <PaymentAnimation
      airline={flight?.airline || 'airline'}
      email={contactInfo.email}
      onDone={() => { setShowAnimation(false); setStep(99); window.scrollTo(0, 0) }}
    />
  }
  if (showAnimation) {
    return <PaymentAnimation airline={flight?.airline || 'airline'} email={contactInfo.email} onDone={() => {}} />
  }

  // ── SUCCESS PAGE ──────────────────────────────────────────────────────────────
  if (step === 99) {
    const bk = confirmedBooking
    return (
      <div className="min-h-screen bg-gray-50 pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-4">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
            <div className="bg-green-500 p-8 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCheckCircle className="text-3xl text-green-500" />
              </div>
              <h1 className="text-2xl font-black text-white">BOOKING CONFIRMED</h1>
              <p className="text-green-100 text-sm mt-1">Your e-ticket has been sent to {contactInfo.email}</p>
            </div>

            <div className="p-6 border-b border-gray-100">
              <div className="flex gap-8">
                <div><div className="text-xs text-gray-400 uppercase tracking-widest">Booking ID</div><div className="font-black text-gray-800">{bk?.booking_id || 'LM' + Date.now()}</div></div>
                {['flight', 'train', 'bus'].includes(type) && (
                  <div><div className="text-xs text-gray-400 uppercase tracking-widest">PNR</div><div className="font-black text-gray-800">{bk?.pnr || '—'}</div></div>
                )}
              </div>
            </div>

            {isFlight && flight && (
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                  <FaPlane className="text-blue-500" />
                  <span className="font-bold text-gray-800">Flight Details</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="text-3xl font-black">{flight.departure_time}</div>
                    <div className="font-bold text-gray-600">{flight.from_code}</div>
                    <div className="text-xs text-gray-400">Terminal {flight.terminal_departure}</div>
                  </div>
                  <div className="flex-1 text-center px-4">
                    <div className="text-xs text-gray-400">{flight.duration} · {flight.stops === 0 ? 'Non Stop' : '1 Stop'}</div>
                    <div className="border-t border-dashed border-gray-300 my-2 relative">
                      <FaPlane className="absolute -top-2 left-1/2 -translate-x-1/2 text-blue-400 text-sm" />
                    </div>
                    <div className="text-xs font-semibold text-blue-600">{flight.airline} · {flight.flight_no}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black">{flight.arrival_time}</div>
                    <div className="font-bold text-gray-600">{flight.to_code}</div>
                    <div className="text-xs text-gray-400">Terminal {flight.terminal_arrival}</div>
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-500 flex gap-4">
                  <span>{bookingData.date ? new Date(bookingData.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>
                  <span>·</span>
                  <span>{classData?.fare_name || classData?.class_type || 'Economy'}</span>
                </div>
              </div>
            )}

            {/* Passenger row */}
            {travelers.length > 0 && (
              <div className="p-6 border-b border-gray-100">
                <div className="font-bold text-gray-800 mb-3">Passengers</div>
                {travelers.map((t, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm py-1">
                    <FaUser className="text-gray-400" />
                    <span className="font-semibold">{t.title} {t.first_name} {t.last_name}</span>
                    {selectedSeat && <span className="ml-auto text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded">Seat {selectedSeat}</span>}
                    {selectedMeal !== 'none' && <span className="text-xs text-green-600">{selectedMeal} meal</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Payment row */}
            <div className="p-6 border-b border-gray-100">
              <div className="font-bold text-gray-800 mb-3">Payment Details</div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Paid</span>
                <span className="font-black text-blue-600 text-lg">{formatINR(pricing.total)}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-gray-600">Payment Method</span>
                <span className="font-semibold">{paymentMethod}</span>
              </div>
            </div>

            <div className="p-6 bg-amber-50">
              <div className="font-bold text-amber-800 mb-2">📋 Important Information</div>
              <ul className="text-xs text-amber-700 space-y-1">
                {type === 'hotel' ? (
                  <>
                    <li>• Standard check-in time is 2:00 PM and check-out is 12:00 PM</li>
                    <li>• Carry a valid government photo ID (Aadhaar / Passport / Voter ID)</li>
                    <li>• Present your booking confirmation ID at the reception</li>
                  </>
                ) : (
                  <>
                    <li>• Web check-in opens 48 hours before departure</li>
                    <li>• Arrive at {type === 'train' ? 'station' : 'airport'} 2 hours before departure (3 hrs for international)</li>
                    <li>• Carry a valid government photo ID (Aadhaar / Passport)</li>
                  </>
                )}
                {isFlight && classData?.baggage_cabin && <li>• Baggage: {classData.baggage_cabin} cabin + {classData.baggage_checkin} check-in</li>}
                {addInsurance && <li>• Travel insurance ID: INS-{Date.now().toString().slice(-6)}</li>}
              </ul>
            </div>

            <div className="p-6 flex gap-3 flex-wrap">
              <button onClick={() => navigate('/my-bookings')} className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition text-center">
                View My Bookings
              </button>
              <button onClick={() => navigate('/')} className="flex-1 border-2 border-gray-200 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-50 transition">
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── BOOKING FORM ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Progress */}
        <div className="mb-6">
          <ProgressBar step={isFlight ? step : step} type={type} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ─ MAIN FORM ─ */}
          <div className="lg:col-span-2 space-y-6">

            {/* STEP 1 — Flight Review (flight only) */}
            {isFlight && step === 1 && flight && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="bg-blue-600 px-6 py-4 flex items-center gap-2">
                    <FaPlane className="text-white" />
                    <h2 className="text-white font-bold">Your Flight</h2>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="text-center">
                        <div className="text-3xl font-black text-gray-900">{flight.departure_time}</div>
                        <div className="text-sm font-bold text-gray-600">{flight.from_code}</div>
                        <div className="text-xs text-gray-400">{flight.from_city}</div>
                        <div className="text-xs text-gray-400">Terminal {flight.terminal_departure}</div>
                      </div>
                      <div className="flex-1 flex flex-col items-center px-4">
                        <div className="text-xs text-gray-400 mb-2">{flight.duration} · {flight.stops === 0 ? 'Non Stop' : '1 Stop'}</div>
                        <div className="w-full flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                          <div className="flex-1 border-t-2 border-dashed border-gray-300 relative">
                            <FaPlane className="absolute -top-2 left-1/2 -translate-x-1/2 text-blue-400 text-sm" />
                          </div>
                          <div className="w-2 h-2 rounded-full bg-gray-400" />
                        </div>
                        <div className="text-xs font-bold text-gray-800 mt-1">{flight.airline} · {flight.flight_no}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-black text-gray-900">{flight.arrival_time}</div>
                        <div className="text-sm font-bold text-gray-600">{flight.to_code}</div>
                        <div className="text-xs text-gray-400">{flight.to_city}</div>
                        <div className="text-xs text-gray-400">Terminal {flight.terminal_arrival}</div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 text-center text-sm text-gray-600">
                      <div><div className="font-bold text-gray-800">{classData?.fare_name || classData?.class_type}</div><div className="text-xs">Fare Type</div></div>
                      <div><div className="font-bold text-gray-800">{classData?.baggage_cabin}</div><div className="text-xs">Cabin Bag</div></div>
                      <div><div className="font-bold text-gray-800">{classData?.baggage_checkin}</div><div className="text-xs">Check-in</div></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h3 className="font-bold text-gray-800 mb-3">Cancellation Policy</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="font-semibold text-gray-700">Cancellation Fee</div>
                      <div className="text-gray-500">{classData?.cancellation_fee === 0 ? 'Free' : formatINR(classData?.cancellation_fee ?? 3500)}</div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-700">Date Change Fee</div>
                      <div className="text-gray-500">{classData?.date_change_fee === 0 ? 'Free' : formatINR(classData?.date_change_fee ?? 3000)}</div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-700">No-Show</div>
                      <div className="text-gray-500">Full fare forfeited</div>
                    </div>
                  </div>
                </div>

                <button onClick={() => { setStep(2); window.scrollTo(0, 0) }}
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
                  Continue to Traveler Details <FaChevronRight />
                </button>
              </div>
            )}

            {/* STEP 2 — Traveler Details */}
            {step === (isFlight ? 2 : 1) && (
              <form onSubmit={handleValidateTravelers} className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FaEnvelope className="text-blue-500" /> Contact Details
                  </h2>
                  <p className="text-xs text-gray-500 mb-4">Your e-ticket and booking confirmation will be sent here.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address *</label>
                      <input type="email" required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm hover:border-blue-300 focus:border-blue-500 focus:outline-none transition-colors"
                        value={contactInfo.email} onChange={e => setContactInfo({ ...contactInfo, email: e.target.value })} placeholder="email@example.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Mobile Number *</label>
                      <div className="flex gap-2">
                        <div className="flex items-center px-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600">+91</div>
                        <input type="tel" required className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm hover:border-blue-300 focus:border-blue-500 focus:outline-none transition-colors"
                          value={contactInfo.phone} onChange={e => setContactInfo({ ...contactInfo, phone: e.target.value })} placeholder="10-digit number" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FaUser className="text-blue-500" /> Traveler Details
                  </h2>
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-2 mb-5">
                    ⚠️ Enter names exactly as they appear on your government-issued ID.
                  </p>
                  <div className="space-y-6">
                    {travelers.map((t, i) => (
                      <div key={i}>
                        {i > 0 && <hr className="mb-6 border-gray-200" />}
                        <h3 className="font-bold text-sm text-gray-700 mb-4 flex items-center gap-2">
                          Adult {i + 1}
                          {i === 0 && <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">Primary Passenger</span>}
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Title</label>
                            <select className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                              value={t.title} onChange={e => handleTravelerChange(i, 'title', e.target.value)}>
                              <option>Mr</option><option>Mrs</option><option>Ms</option><option>Master</option><option>Dr</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">First Name *</label>
                            <input required className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                              value={t.first_name} onChange={e => handleTravelerChange(i, 'first_name', e.target.value)} placeholder="First Name" />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Last Name *</label>
                            <input required className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                              value={t.last_name} onChange={e => handleTravelerChange(i, 'last_name', e.target.value)} placeholder="Last Name" />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Age *</label>
                            <input required type="number" min="1" max="120" className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                              value={t.age} onChange={e => handleTravelerChange(i, 'age', e.target.value)} placeholder="Age" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit"
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
                  {isFlight ? 'Continue to Extras' : 'Continue to Payment'} <FaChevronRight />
                </button>
                {isFlight && (
                  <button type="button" onClick={() => { setStep(1); window.scrollTo(0, 0) }} className="w-full py-2 text-sm text-gray-400 hover:text-gray-600">
                    ← Back to Flight Review
                  </button>
                )}
              </form>
            )}

            {/* STEP 3 — Extras (flight only) */}
            {isFlight && step === 3 && (
              <div className="space-y-6">
                {/* Meal selection */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">🍱 Add Meal</h2>
                  <div className="space-y-2">
                    {[['none', 'No Meal', ''], ['veg', '🥗 Veg Meal', '+₹350'], ['nonveg', '🍗 Non-Veg Meal', '+₹350'], ['jain', '🌱 Jain Meal', '+₹350']].map(([v, l, p]) => (
                      <label key={v} className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border-2 transition-all ${selectedMeal === v ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className="flex items-center gap-3">
                          <input type="radio" name="meal" className="accent-blue-600" checked={selectedMeal === v} onChange={() => setSelectedMeal(v)} />
                          <span className="font-semibold text-sm">{l}</span>
                        </div>
                        {p && <span className="text-sm font-bold text-green-600">{p}/person</span>}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Seat quick pick */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-2">💺 Seat Preference</h2>
                  <p className="text-xs text-gray-400 mb-4">Quick pick — window seats available. +₹200 per person</p>
                  <div className="grid grid-cols-4 gap-2 max-w-xs">
                    {['12A', '12F', '14A', '14F', '18A', '18F', '22A', '22F'].map(s => (
                      <button key={s} type="button" onClick={() => setSelectedSeat(selectedSeat === s ? null : s)}
                        className={`py-2 rounded-lg text-sm font-bold border-2 transition-all ${selectedSeat === s ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-200 hover:border-blue-300 text-gray-700'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-gray-400">All are window (A/F) seats · Economy</div>
                </div>

                {/* Travel insurance */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <h2 className="text-lg font-bold text-gray-900 mb-1">✈️ Flight Protection Plan</h2>
                      <p className="text-sm text-gray-500 mb-3">+₹199/person — recommended for all travellers</p>
                      <ul className="text-xs text-gray-600 space-y-1">
                        <li className="flex items-center gap-2"><FaCheck className="text-green-500 text-xs" /> Trip cancellation up to ₹50,000</li>
                        <li className="flex items-center gap-2"><FaCheck className="text-green-500 text-xs" /> Baggage loss up to ₹15,000</li>
                        <li className="flex items-center gap-2"><FaCheck className="text-green-500 text-xs" /> Medical emergency up to ₹2,00,000</li>
                      </ul>
                    </div>
                    <div className="flex flex-col gap-2 items-end">
                      <button type="button" onClick={() => setAddInsurance(!addInsurance)}
                        className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all ${addInsurance ? 'bg-green-600 border-green-600 text-white' : 'border-gray-300 text-gray-600 hover:border-green-400'}`}>
                        {addInsurance ? '✓ Added' : 'Add Insurance'}
                      </button>
                      <button type="button" onClick={() => setAddInsurance(false)} className="text-xs text-gray-400 hover:underline">No thanks</button>
                    </div>
                  </div>
                </div>

                <button onClick={() => { setStep(4); window.scrollTo(0, 0) }}
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
                  Continue to Payment <FaChevronRight />
                </button>
                <button type="button" onClick={() => { setStep(2); window.scrollTo(0, 0) }} className="w-full py-2 text-sm text-gray-400 hover:text-gray-600">
                  ← Back
                </button>
              </div>
            )}

            {/* STEP 4 — Payment */}
            {step === (isFlight ? 4 : 2) && (
              <div className="space-y-6">
                {/* countdown */}
                <div className="bg-orange-50 border border-orange-200 rounded-2xl px-6 py-3 flex items-center justify-between">
                  <span className="text-sm text-orange-700 font-semibold">🔒 Fare locked at {formatINR(getPricing().total)}</span>
                  <CountdownTimer seconds={8 * 60} label="Price expires in" />
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <FaShieldAlt className="text-2xl text-green-500" />
                    <div>
                      <div className="font-bold text-gray-800">Secure 256-bit Encrypted Payment</div>
                      <div className="text-xs text-gray-400">Your card details are never stored on our servers</div>
                    </div>
                  </div>

                  <PromoCodeInput
                     bookingType={type}
                     baseFare={pricing.original_total}
                     operatorName={bookingData.flight?.airline || bookingData.bus?.operator || bookingData.hotel?.name || ''}
                     paymentMethod={paymentMethod}
                     onDiscountApplied={(discount, code) => {
                       setCouponDiscount(discount);
                       setAppliedCoupon(code);
                     }}
                  />

                  <h2 className="text-lg font-bold text-gray-900 mt-6 mb-4">Select Payment Method</h2>
                  <div className="space-y-3 mb-6">
                    {['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet'].map(m => (
                      <label key={m} className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer border-2 transition-all ${paymentMethod === m ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" className="accent-blue-600 w-4 h-4" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                        {m.includes('Card') ? <FaCreditCard className="text-gray-500" /> : <FaWallet className="text-gray-500" />}
                        <span className={`font-semibold ${paymentMethod === m ? 'text-blue-700' : 'text-gray-700'}`}>{m}</span>
                        {m === 'UPI' && <span className="ml-auto text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full font-bold">Instant</span>}
                      </label>
                    ))}
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 mb-6 text-sm text-gray-500 border border-gray-200">
                    <FaInfoCircle className="inline mr-1 text-gray-400" /> This is a demonstration environment. No real payment will be processed.
                  </div>

                  <button onClick={processBooking} disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl text-lg flex items-center justify-center gap-2 shadow-xl shadow-blue-500/30 transition disabled:opacity-60">
                    {loading
                      ? <span className="flex items-center gap-2"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</span>
                      : <><FaLock /> Pay {formatINR(getPricing().total)} Securely</>
                    }
                  </button>

                  <button onClick={() => { setStep(isFlight ? 3 : 1); window.scrollTo(0, 0) }} disabled={loading}
                    className="w-full mt-3 py-2 text-sm text-gray-400 hover:text-gray-600">
                    ← Back
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ─ SIDEBAR ─ */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
              <div className="bg-gray-900 text-white p-5">
                <div className="text-xs text-gray-400 uppercase tracking-widest mb-1">Price Summary</div>
                {isFlight && flight && (
                  <div>
                    <div className="font-black text-lg">{flight.airline} · {flight.flight_no}</div>
                    <div className="text-sm text-gray-400 mt-0.5">
                      {flight.from_code} <FaArrowRight className="inline text-xs mx-1" /> {flight.to_code}
                      {bookingData.date && <span className="ml-2">{new Date(bookingData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{classData?.fare_name} · {count} Traveller{count > 1 ? 's' : ''}</div>
                  </div>
                )}
                {!isFlight && (
                  <div className="font-black text-lg">
                    {bookingData.hotel?.name || bookingData.bus?.operator || bookingData.train?.train_name || bookingData.pkg?.title || 'Booking'}
                  </div>
                )}
              </div>
              <div className="p-5 space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Base Fare ({count} pax)</span>
                  <span className="font-semibold">{formatINR(pricing.base_fare)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Taxes & GST</span>
                  <span className="font-semibold">{formatINR(pricing.taxes)}</span>
                </div>
                {pricing.extras > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Add-ons</span>
                    <span className="font-semibold">{formatINR(pricing.extras)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Convenience Fee</span>
                  <span className="font-semibold">{formatINR(pricing.convenience_fee)}</span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-green-600 font-bold">
                    <span>Promo Discount</span>
                    <span>-{formatINR(pricing.discount)}</span>
                  </div>
                )}
                <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between font-black text-base">
                  <span>TOTAL</span>
                  <span className="text-blue-600">{formatINR(pricing.total)}</span>
                </div>
              </div>
              <div className="border-t border-gray-100 p-4 flex items-center gap-2 text-xs text-gray-500">
                <FaLock className="text-green-500" /> 100% Secure Payment · 256-bit SSL
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
