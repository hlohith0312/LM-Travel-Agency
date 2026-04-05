import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Fuse from 'fuse.js';
import toast from 'react-hot-toast';
import { FaSearch, FaExchangeAlt, FaCalendarAlt, FaChevronDown, FaBus } from 'react-icons/fa';
import '../styles/Buses.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ─── BUS TERMINAL DROPDOWN ─────────────────────────────────────────────────────────
function BusCityDropdown({ value, cities, onChange, placeholder, exclude }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { 
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  const results = useMemo(() => {
    if (!query) return cities.filter(c => c._id !== exclude?._id);
    let q = query.toLowerCase().trim();
    
    // Typo aliasing
    if (q.includes('bengal') || q.includes('bangl')) q = 'bangalore';
    if (q === 'del' || q === 'new del') q = 'delhi';
    if (q === 'mum' || q === 'bombay') q = 'mumbai';
    if (q.includes('chenai')) q = 'chennai';

    return cities.filter(c => {
      if (c._id === exclude?._id) return false;
      return c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q) || c.terminals?.some(t => t.name.toLowerCase().includes(q));
    });
  }, [query, cities, exclude]);

  const handleFocus = () => setOpen(true);
  const handleChange = (e) => {
    setQuery(e.target.value);
    setOpen(true);
  };
  const handleSelect = (c) => {
    onChange(c);
    setQuery('');
    setOpen(false);
  };
  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    setQuery('');
    setOpen(true);
  };

  return (
    <div ref={ref} className="relative w-full h-full">
      {value ? (
        <div 
          onClick={() => setOpen(true)}
          className="w-full h-full text-left bg-white border-2 border-gray-200 rounded-xl px-4 py-3 hover:border-red-400 transition-colors cursor-pointer flex justify-between items-center"
        >
          <div className="flex-1 overflow-hidden">
            <div className="text-xl font-bold text-gray-900 leading-tight truncate px-1 pb-1">{value.name.split(',')[0]}</div>
            <div className="text-xs text-gray-500 truncate px-1">{value.state || 'India'}</div>
          </div>
          <button type="button" onClick={handleClear} className="text-gray-400 hover:text-red-500 text-xl font-bold px-2">&times;</button>
        </div>
      ) : (
        <input 
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={placeholder}
          className="w-full h-full text-left bg-white border-2 border-gray-200 rounded-xl px-4 py-3 hover:border-red-400 focus:border-red-500 focus:outline-none transition-colors text-lg font-semibold text-gray-800 placeholder-gray-400"
        />
      )}

      {open && (
        <div className="absolute z-50 top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden max-h-80 flex flex-col">
          <div className="overflow-y-auto">
            {!query && <div className="px-4 pt-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50 border-b border-gray-100">Popular Cities</div>}
            {results.slice(0, 10).map(c => (
               <button key={c._id} type="button"
                 onMouseDown={() => handleSelect(c)}
                 className="w-full text-left px-4 py-3 hover:bg-red-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-0"
               >
                 <div className="w-10 flex justify-center">
                    <FaBus className="text-red-500 opacity-60 text-xl" />
                 </div>
                 <div className="flex-1 overflow-hidden">
                   <div className="text-sm font-bold text-gray-800 truncate">{c.name}</div>
                   <div className="text-xs text-gray-400 truncate">{c.state || 'India'}</div>
                 </div>
               </button>
            ))}
            {results.length === 0 && <div className="p-4 text-center text-gray-400 text-sm">No cities found</div>}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── PASSENGERS DROPDOWN ─────────────────────────────────────────────────────────
function BusPassengersPanel({ passengers, setPassengers }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, []);

  return (
    <div ref={ref} className="relative h-full">
      <button type="button" onClick={() => setOpen(!open)}
        className="w-full h-full text-left bg-white border-2 border-gray-200 rounded-xl px-4 py-3 hover:border-red-400 transition-colors flex items-center justify-between"
      >
        <div>
          <div className="text-sm font-bold text-gray-800">{passengers} Passenger{passengers !== 1 ? 's' : ''}</div>
          <div className="text-xs text-gray-400">Seat(s)</div>
        </div>
        <FaChevronDown className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 top-full right-0 mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 min-w-[260px] p-4">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
             <div>
                <div className="font-semibold text-gray-800 text-sm">Seats</div>
                <div className="text-xs text-gray-400">Max 6 per booking</div>
             </div>
             <div className="flex items-center gap-3">
                <button type="button" onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-600 hover:border-red-400 hover:text-red-600 transition disabled:opacity-30"
                  disabled={passengers <= 1}
                >−</button>
                <span className="w-4 text-center font-bold">{passengers}</span>
                <button type="button" onClick={() => setPassengers(Math.min(6, passengers + 1))}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-600 hover:border-red-400 hover:text-red-600 transition disabled:opacity-30"
                  disabled={passengers >= 6}
                >+</button>
             </div>
          </div>
          <button type="button" onClick={() => setOpen(false)}
            className="mt-4 w-full bg-red-600 text-white font-bold py-2 rounded-xl hover:bg-red-700 transition">
            Done
          </button>
        </div>
      )}
    </div>
  )
}


// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Buses() {
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  
  // Search state
  const [fromCity, setFromCity] = useState(null);
  const [toCity, setToCity] = useState(null);
  const [date, setDate] = useState(todayStr());
  const [passengers, setPassengers] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/buses/cities`).then(v => {
      if (v.data?.success) setCities(v.data.cities);
    }).catch(e => console.error("Failed loading cities", e));
  }, []);

  const handleSearch = (e) => {
    e && e.preventDefault();
    if (!fromCity || !toCity) { toast.error('Please select Origin and Destination'); return }
    if (fromCity._id === toCity._id) { toast.error('Origin and Destination cannot be the same'); return }
    
    setLoading(true);
    setTimeout(() => {
      navigate(`/buses/search?from=${encodeURIComponent(fromCity.name)}&to=${encodeURIComponent(toCity.name)}&date=${date}&passengers=${passengers}`);
    }, 1000);
  };

  const swap = () => {
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* ── SEARCH FORM (Matches Flights UI exactly) ── */}
      <div className="bg-gradient-to-br from-red-700 to-red-900 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-white text-3xl font-black mb-6">🚌 Book Bus Tickets</h1>

          <form onSubmit={handleSearch}>
            <div className="bg-white rounded-2xl p-4 shadow-xl">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
                
                {/* FROM */}
                <div className="md:col-span-3 flex flex-col">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">From</div>
                  <BusCityDropdown value={fromCity} cities={cities} onChange={setFromCity} exclude={toCity} placeholder="Departure City" />
                </div>

                {/* SWAP */}
                <div className="md:col-span-1 flex items-center justify-center pt-5">
                  <button type="button" onClick={swap}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-red-400 hover:text-red-600 hover:rotate-180 transition-all duration-300 shadow-sm bg-white z-10">
                    <FaExchangeAlt />
                  </button>
                </div>

                {/* TO */}
                <div className="md:col-span-3 flex flex-col">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">To</div>
                  <BusCityDropdown value={toCity} cities={cities} onChange={setToCity} exclude={fromCity} placeholder="Destination City" />
                </div>

                {/* DATE */}
                <div className="md:col-span-2 flex flex-col relative">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Departure</div>
                  <div className="relative h-full flex items-center">
                    <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10 pointer-events-none" />
                    <input type="date" value={date} onChange={e => setDate(e.target.value)}
                      min={todayStr()} required
                      className="w-full h-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-red-400 focus:border-red-500 focus:outline-none transition-colors box-border" />
                  </div>
                </div>

                {/* TRAVELERS */}
                <div className="md:col-span-3 flex flex-col h-full">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Travellers</div>
                  <BusPassengersPanel passengers={passengers} setPassengers={setPassengers} />
                </div>

                {/* SEARCH BUTTON */}
                <div className="md:col-span-12 mt-4">
                  <button type="submit" disabled={loading}
                    className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-black py-4 px-8 rounded-xl text-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-500/30">
                    {loading ? <span className="animate-pulse">FINDING BUSES...</span> : <><FaSearch /> SEARCH BUSES</>}
                  </button>
                </div>

              </div>
            </div>
          </form>
        </div>
      </div>

      {/* ── OFFERS & FEATURES (Matches Flights UI layout) ── */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-black text-gray-800 mb-6">Trending Offers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Offer 1 */}
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-5 border border-red-100 flex items-center gap-4 hover:shadow-md transition">
             <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center text-2xl">🚌</div>
             <div>
                <div className="text-xs font-bold text-red-600 bg-white px-2 py-0.5 rounded-full inline-block border border-red-200 mb-1">BUS</div>
                <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">Save up to ₹250 on Bus tickets</h3>
                <div className="text-xs text-gray-500 font-mono font-bold">Use Code: FIRSTBUS</div>
             </div>
          </div>
          {/* Offer 2 */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-5 border border-green-100 flex items-center gap-4 hover:shadow-md transition">
             <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center text-2xl">⚡</div>
             <div>
                <div className="text-xs font-bold text-green-700 bg-white px-2 py-0.5 rounded-full inline-block border border-green-200 mb-1">NUEGO</div>
                <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">Flat 10% Off on Electric Buses</h3>
                <div className="text-xs text-gray-500 font-mono font-bold">Use Code: GREEN</div>
             </div>
          </div>
          {/* Offer 3 */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100 flex items-center gap-4 hover:shadow-md transition">
             <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-2xl">🏛️</div>
             <div>
                <div className="text-xs font-bold text-blue-700 bg-white px-2 py-0.5 rounded-full inline-block border border-blue-200 mb-1">GOVT BUSES</div>
                <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">Exclusive ₹100 Off on KSRTC</h3>
                <div className="text-xs text-gray-500 font-mono font-bold">Use Code: STATEBUS</div>
             </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col md:flex-row justify-between divide-y md:divide-y-0 md:divide-x divide-gray-100">
           <div className="flex-1 py-4 md:py-0 md:px-6 flex items-start gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-2xl mx-auto md:mx-0 flex-shrink-0">🛡️</div>
              <div>
                 <h4 className="font-bold text-gray-900 mb-1">LM Travel Promise</h4>
                 <p className="text-sm text-gray-500">Multiple options, best prices & safety guaranteed for every journey.</p>
              </div>
           </div>
           <div className="flex-1 py-4 md:py-0 md:px-6 flex items-start gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-2xl mx-auto md:mx-0 flex-shrink-0">✅</div>
              <div>
                 <h4 className="font-bold text-gray-900 mb-1">Free Cancellation</h4>
                 <p className="text-sm text-gray-500">Get full refund if you cancel up to 24 hours before journey.</p>
              </div>
           </div>
           <div className="flex-1 py-4 md:py-0 md:px-6 flex items-start gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-2xl mx-auto md:mx-0 flex-shrink-0">🎧</div>
              <div>
                 <h4 className="font-bold text-gray-900 mb-1">24/7 Customer Care</h4>
                 <p className="text-sm text-gray-500">We are always here to help you before, during and after your trip.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
