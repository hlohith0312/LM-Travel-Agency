import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Fuse from 'fuse.js';
import toast from 'react-hot-toast';
import '../styles/Trains.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Popular stations fallback
const POPULAR_STATIONS = [
  { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi', zone: 'NR' },
  { code: 'CSTM', name: 'Mumbai CST', city: 'Mumbai', zone: 'CR' },
  { code: 'BCT', name: 'Mumbai Central', city: 'Mumbai', zone: 'WR' },
  { code: 'SBC', name: 'KSR Bangalore City Jn', city: 'Bangalore', zone: 'SWR' },
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai', zone: 'SR' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', zone: 'ER' },
  { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', zone: 'SCR' },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', zone: 'WR' },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', zone: 'ECR' },
  { code: 'LKO', name: 'Lucknow Charbagh NR', city: 'Lucknow', zone: 'NR' },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const TRAIN_TYPE_COLORS = {
  'Rajdhani': '#e91e63', 'Shatabdi': '#9c27b0', 'Vande Bharat': '#ff5722',
  'Duronto': '#2196f3', 'Garib Rath': '#4caf50', 'Superfast': '#ff9800',
  'Express': '#607d8b', 'Mail': '#795548', 'Intercity': '#00bcd4', 'Humsafar': '#673ab7',
};

function formatTime(t) { return t || '--:--'; }
function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
function toISODate(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0]; }

// ─── STATION DROPDOWN ─────────────────────────────────────────────────────────
function StationDropdown({ value, stations, onSelect, placeholder, onClear }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const fuse = useRef(new Fuse(stations, { keys: ['code', 'name', 'city'], threshold: 0.3 }));

  useEffect(() => { fuse.current = new Fuse(stations, { keys: ['code', 'name', 'city'], threshold: 0.3 }); }, [stations]);
  useEffect(() => { const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);

  const handleFocus = () => { setOpen(true); if (!q) setResults(stations.slice(0, 8)); };
  const handleChange = (e) => {
    const v = e.target.value; setQ(v);
    if (!v) { setResults(stations.slice(0, 8)); }
    else { setResults(fuse.current.search(v).slice(0, 10).map(r => r.item)); }
  };
  const handleSelect = (s) => { onSelect(s); setQ(''); setOpen(false); };

  return (
    <div className="station-dropdown" ref={ref}>
      {value ? (
        <div className="station-selected" onClick={() => { setOpen(true); }}>
          <span className="station-code">{value.code}</span>
          <div className="station-info">
            <span className="station-name">{value.name}</span>
            <span className="station-city">{value.city}</span>
          </div>
          <button className="station-clear" onClick={e => { e.stopPropagation(); onClear(); }}>&times;</button>
        </div>
      ) : (
        <input className="station-input" value={q} onChange={handleChange} onFocus={handleFocus} placeholder={placeholder} />
      )}
      {open && (
        <div className="station-list">
          <div className="station-list-header">🔍 Search city, station or code</div>
          {results.length === 0 && <div className="station-list-empty">No stations found</div>}
          {results.map(s => (
            <div key={s.code} className="station-item" onMouseDown={() => handleSelect(s)}>
              <div>
                <span className="sitem-code">{s.code}</span>
                <span className="sitem-name">{s.name}</span>
              </div>
              <div className="sitem-meta">
                <span className="sitem-city">{s.city}</span>
                <span className="sitem-zone zone-badge">{s.zone}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── RUN DAYS DISPLAY ─────────────────────────────────────────────────────────
function RunDays({ runDays, selectedDate }) {
  const todayIndex = selectedDate ? new Date(selectedDate).getDay() : new Date().getDay();
  const irctcDayIndex = todayIndex === 0 ? 6 : todayIndex - 1; // IRCTC: Mon=0, Sun=6
  return (
    <div className="run-days">
      {DAY_KEYS.map((key, i) => (
        <span key={key} className={`run-day-dot ${runDays?.[key] ? 'active' : 'inactive'} ${i === irctcDayIndex ? 'today' : ''}`} title={DAYS[i]}>
          {DAYS[i].charAt(0)}
        </span>
      ))}
    </div>
  );
}

// ─── AVAILABILITY BADGE ───────────────────────────────────────────────────────
function AvlBadge({ status, display }) {
  const cls = status === 'AVL' ? 'avl-avl' : status === 'RAC' ? 'avl-rac' : status === 'WL' ? 'avl-wl' : status === 'REGRET' ? 'avl-regret' : 'avl-na';
  return <span className={`avl-badge ${cls}`}>{display || status}</span>;
}

// ─── DATE SLIDER ─────────────────────────────────────────────────────────────
function DateSlider({ selectedDate, onDateChange, trainCounts }) {
  const todayRaw = new Date();
  const todayISO = toISODate(todayRaw);
  
  // Create 7 dates starting from selectedDate, but not before today
  const selectedObj = new Date(selectedDate);
  const diffToToday = Math.floor((selectedObj - new Date(todayISO)) / 86400000);
  
  // Center around selected date, but shift if it would mean past dates
  // Usually we show selectedDate - 3 to selectedDate + 3
  // But if diffToToday < 3, we adjust the offset so we don't go before today
  const offsetStart = diffToToday < 3 ? -diffToToday : -3;
  
  const dates = Array.from({ length: 7 }, (_, i) => addDays(selectedObj, offsetStart + i));

  return (
    <div className="date-slider">
      {dates.map(d => {
        const iso = toISODate(d);
        const isSelected = iso === selectedDate;
        const isToday = todayISO === iso;
        return (
          <button key={iso} className={`date-slot ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`} onClick={() => onDateChange(iso)}>
            <div className="date-slot-day">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
            <div className="date-slot-num">{d.getDate()} {d.toLocaleDateString('en-IN', { month: 'short' })}</div>
            {trainCounts?.[iso] !== undefined && <div className="date-slot-count">{trainCounts[iso]} trains</div>}
          </button>
        );
      })}
    </div>
  );
}

// ─── TRAIN CARD ───────────────────────────────────────────────────────────────
function TrainCard({ train, selectedDate, passengers, onBook }) {
  const [expanded, setExpanded] = useState(null); // 'fares' | 'schedule' | 'quota'
  const color = TRAIN_TYPE_COLORS[train.train_type] || '#607d8b';
  const navigate = useNavigate();

  const todayRaw = new Date();
  const dayOfWeek = selectedDate ? new Date(selectedDate).getDay() : todayRaw.getDay();
  const irctcDay = DAY_KEYS[dayOfWeek === 0 ? 6 : dayOfWeek - 1];
  const runsToday = train.run_days?.[irctcDay];

  // Time Validation: Prevent booking passed trains for 'today'
  const isTodayDate = selectedDate === toISODate(todayRaw);
  const currentTimeStr = todayRaw.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
  const hasDeparted = isTodayDate && (train.departure_time || '00:00') <= currentTimeStr;

  const bookableClasses = (train.classes || []).filter(c =>
    ['SL', '3A', '2A', '1A', 'CC', 'EC'].includes(c.code) && c.availability?.status !== 'N/A'
  );

  const handleBook = (cls) => {
    if (hasDeparted) return;
    navigate('/train-booking', {
      state: {
        item: train,
        selectedClass: cls,
        date: selectedDate,
        passengers: passengers || { adults: 1, seniors: 0, children: 0 }
      }
    });
  };

  return (
    <div className={`train-card ${!runsToday ? 'does-not-run' : ''}`}>
      {/* Train Header */}
      <div className="train-card-header">
        <div className="train-identity">
          <div className="train-number-badge" style={{ borderLeft: `4px solid ${color}` }}>
            <span className="train-num">{train.train_number}</span>
            <span className="train-type-tag" style={{ background: color }}>{train.train_type}</span>
          </div>
          <div>
            <div className="train-name">{train.train_name}</div>
            <RunDays runDays={train.run_days} selectedDate={selectedDate} />
          </div>
        </div>
        <div className="train-icons">
          {train.has_pantry && <span className="train-icon" title="Pantry Car">🍽️</span>}
          {train.has_wifi && <span className="train-icon" title="WiFi">📶</span>}
          {train.meals_included && <span className="train-icon" title="Meals Included">🥗</span>}
          {!runsToday && <span className="no-run-badge">Does not run on selected date</span>}
          {runsToday && hasDeparted && <span className="no-run-badge" style={{ background: '#e53935' }}>Train Departed</span>}
        </div>
      </div>

      {/* Journey Info */}
      <div className="train-journey">
        <div className="journey-dep">
          <div className="journey-time">{formatTime(train.departure_time)}</div>
          <div className="journey-code">{train.from_station}</div>
          <div className="journey-city">{train.from_city}</div>
          {train.from_platform && <div className="journey-pf">PF {train.from_platform}</div>}
        </div>
        <div className="journey-mid">
          <div className="journey-duration">{train.duration}</div>
          <div className="journey-line">
            <span className="journey-line-bar"></span>
            <span className="journey-train-icon">🚂</span>
            <span className="journey-line-bar"></span>
          </div>
          <div className="journey-stops-badge">
            {train.train_type === 'Duronto' || train.train_type === 'Rajdhani' ? 'LIMITED STOPS' : 'Express'}
          </div>
          {train.distance_km && <div className="journey-km">{train.distance_km} km</div>}
        </div>
        <div className="journey-arr">
          <div className="journey-time">
            {formatTime(train.arrival_time)}
            {train.arrives_next_day > 0 && (
              <span className={`next-day-badge ${train.arrives_next_day > 1 ? 'day2' : ''}`}>
                +{train.arrives_next_day}
              </span>
            )}
          </div>
          <div className="journey-code">{train.to_station}</div>
          <div className="journey-city">{train.to_city}</div>
          {train.to_platform && <div className="journey-pf">PF {train.to_platform}</div>}
        </div>
      </div>

      {/* Class Availability Grid */}
      <div className="class-grid">
        {bookableClasses.map((cls, i) => (
          <div key={cls.code} className={`class-card ${cls.availability?.status?.toLowerCase() || ''}`}>
            {i === 0 && cls.availability?.status === 'AVL' && <div className="lowest-fare-badge">💚 LOWEST FARE</div>}
            <div className="class-code-row">
              <span className="class-code">{cls.code}</span>
              <span className="class-fullname">{cls.name}</span>
            </div>
            <AvlBadge status={cls.availability?.status} display={cls.availability?.display} />
            {cls.fare && (
              <div className="class-price">
                ₹{cls.fare.total.toLocaleString('en-IN')}
                <span className="price-label"> /person</span>
              </div>
            )}
            <button className="book-class-btn" disabled={!runsToday || hasDeparted || cls.availability?.status === 'N/A'} onClick={() => handleBook(cls)}>
              {hasDeparted ? 'Departed' : (!runsToday ? 'N/A' : (cls.availability?.status === 'REGRET' ? 'Book (Check Quota)' : 'Book'))}
            </button>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="train-card-actions">
        <button className="action-btn" onClick={() => setExpanded(expanded === 'quota' ? null : 'quota')}>
          💺 Check Quota
        </button>
        <button className="action-btn" onClick={() => setExpanded(expanded === 'schedule' ? null : 'schedule')}>
          📋 Train Schedule
        </button>
        <button className="action-btn" onClick={() => setExpanded(expanded === 'fare' ? null : 'fare')}>
          💰 Fare Details
        </button>
      </div>

      {/* Expanded: Quota */}
      {expanded === 'quota' && (
        <div className="expanded-section">
          <div className="quota-grid">
            {bookableClasses.map(cls => (
              <div key={cls.code} className="quota-row">
                <span className="quota-class">{cls.code}</span>
                <div className="quota-items">
                  <div className="quota-item">
                    <span className="quota-label">General (GN)</span>
                    <AvlBadge status={cls.availability?.status} display={cls.availability?.display} />
                    {cls.fare && <span className="quota-price">₹{cls.fare.total.toLocaleString('en-IN')}</span>}
                  </div>
                  <div className="quota-item">
                    <span className="quota-label">Ladies (LD)</span>
                    <AvlBadge status="AVL" display={`AVL ${Math.floor(Math.random() * 5) + 1}`} />
                    {cls.fare && <span className="quota-price">₹{cls.fare.total.toLocaleString('en-IN')}</span>}
                  </div>
                  <div className="quota-item">
                    <span className="quota-label">Sr. Citizen (SS)</span>
                    <AvlBadge status="AVL" display="AVL 6" />
                    {cls.fare && <span className="quota-price">₹{Math.round(cls.fare.total * 0.6).toLocaleString('en-IN')}</span>}
                  </div>
                  <div className="quota-item tatkal">
                    <span className="quota-label">Tatkal (TQ)</span>
                    <span className="tatkal-timer">Opens 10:00 AM, {formatDate(addDays(new Date(selectedDate || new Date()), -2))}</span>
                    {cls.fare && <span className="quota-price">₹{cls.fare.tatkalTotal?.toLocaleString('en-IN')}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expanded: Schedule */}
      {expanded === 'schedule' && (
        <div className="expanded-section">
          <ScheduleTable trainNumber={train.train_number} fromCode={train.from_station} toCode={train.to_station} />
        </div>
      )}

      {/* Expanded: Fare */}
      {expanded === 'fare' && (
        <div className="expanded-section">
          <div className="fare-table">
            <div className="fare-table-header">
              <span>Class</span><span>Base</span><span>Resv.</span><span>SF</span><span>GST</span><span>Total</span><span>Tatkal</span>
            </div>
            {bookableClasses.map(cls => cls.fare && (
              <div key={cls.code} className="fare-table-row">
                <span className="ft-code">{cls.code}</span>
                <span>₹{cls.fare.base}</span>
                <span>₹{cls.fare.resv}</span>
                <span>₹{cls.fare.sf}</span>
                <span>₹{cls.fare.gst}</span>
                <span className="ft-total">₹{cls.fare.total.toLocaleString('en-IN')}</span>
                <span>₹{cls.fare.tatkalTotal?.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
          <p className="fare-note">* Fare per adult. Senior citizens get 40% (men) / 50% (women) concession on base fare.</p>
        </div>
      )}
    </div>
  );
}

// ─── SCHEDULE TABLE (async) ───────────────────────────────────────────────────
function ScheduleTable({ trainNumber, fromCode, toCode }) {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    axios.get(`${API}/trains/${trainNumber}/schedule`).then(r => setSchedule(r.data.schedule)).catch(() => {}).finally(() => setLoading(false));
  }, [trainNumber]);

  if (loading) return <div className="schedule-loading">Loading schedule...</div>;
  const stops = schedule?.stops || [];

  return (
    <div className="schedule-table-wrap">
      <table className="schedule-table">
        <thead><tr><th>Stn</th><th>Station Name</th><th>Arrival</th><th>Departure</th><th>Day</th><th>Dist</th></tr></thead>
        <tbody>
          {stops.map((stop, i) => (
            <tr key={i} className={stop.station_code === fromCode ? 'sched-from' : stop.station_code === toCode ? 'sched-to' : ''}>
              <td className="sched-code">{stop.station_code}</td>
              <td>{stop.station_name}</td>
              <td>{i === 0 ? '—' : stop.arrival_time || '—'}</td>
              <td>{i === stops.length - 1 ? '—' : stop.departure_time || '—'}</td>
              <td>Day {stop.day || 1}</td>
              <td>{stop.distance_from_origin ? `${stop.distance_from_origin}km` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {stops.length === 0 && <div className="schedule-na">Schedule not available. <a href={`https://www.irctc.co.in`} target="_blank" rel="noreferrer">Check on IRCTC</a></div>}
    </div>
  );
}

// ─── FILTER PANEL ─────────────────────────────────────────────────────────────
function FilterPanel({ filters, onChange }) {
  const trainTypes = ['Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Garib Rath', 'Superfast', 'Express', 'Mail'];
  const classes = ['SL', '3A', '2A', '1A', 'CC', 'EC'];
  const depSlots = [
    { label: '🌙 Night', sub: '00:00–06:00', key: 'night' },
    { label: '🌅 Early', sub: '06:00–12:00', key: 'morning' },
    { label: '☀️ Afternoon', sub: '12:00–18:00', key: 'afternoon' },
    { label: '🌆 Evening', sub: '18:00–24:00', key: 'evening' },
  ];

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <span>🔽 Filters</span>
        <button className="filter-reset" onClick={() => onChange('reset')}>Reset All</button>
      </div>

      <div className="filter-section">
        <div className="filter-label">DEPARTURE TIME</div>
        <div className="dep-slots">
          {depSlots.map(s => (
            <button key={s.key} className={`dep-slot ${filters.depSlots?.includes(s.key) ? 'active' : ''}`}
              onClick={() => onChange('depSlot', s.key)}>
              <div>{s.label}</div>
              <div className="dep-slot-sub">{s.sub}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-label">TRAIN TYPE</div>
        {trainTypes.map(t => (
          <label key={t} className="filter-check">
            <input type="checkbox" checked={!filters.excludeTypes?.includes(t)} onChange={() => onChange('trainType', t)} />
            <span>{t}</span>
          </label>
        ))}
      </div>

      <div className="filter-section">
        <div className="filter-label">CLASSES AVAILABLE</div>
        {classes.map(c => (
          <label key={c} className="filter-check">
            <input type="checkbox" checked={!filters.excludeClasses?.includes(c)} onChange={() => onChange('class', c)} />
            <span>{c}</span>
          </label>
        ))}
      </div>

      <div className="filter-section">
        <div className="filter-label">AVAILABILITY</div>
        {['AVL', 'RAC', 'WL'].map(s => (
          <label key={s} className="filter-check">
            <input type="checkbox" checked={filters.avlStatuses?.includes(s)} onChange={() => onChange('avlStatus', s)} />
            <span>{s === 'AVL' ? '✅ Available' : s === 'RAC' ? '🔵 RAC' : '🟡 Waitlist'}</span>
          </label>
        ))}
      </div>

      <div className="filter-section">
        <div className="filter-label">FEATURES</div>
        <label className="filter-check"><input type="checkbox" checked={!!filters.pantryOnly} onChange={() => onChange('pantry')} /><span>🍽️ Pantry Car</span></label>
        <label className="filter-check"><input type="checkbox" checked={!!filters.wifiOnly} onChange={() => onChange('wifi')} /><span>📶 WiFi</span></label>
      </div>
    </div>
  );
}

// ─── SKELETON LOADER ──────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skel skel-title"></div>
      <div className="skel skel-journey"></div>
      <div className="skel skel-classes"></div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN TRAINS PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function Trains() {
  const navigate = useNavigate();
  const location = useLocation();
  const [allStations, setAllStations] = useState(POPULAR_STATIONS);
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [date, setDate] = useState(toISODate(new Date()));
  const [passengers, setPassengers] = useState({ adults: 1, seniors: 0, children: 0, infants: 0 });
  const [classCode, setClassCode] = useState('ALL');
  const [quota, setQuota] = useState('GN');
  const [showPassPanel, setShowPassPanel] = useState(false);
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [sort, setSort] = useState('departure');
  const [filters, setFilters] = useState({ depSlots: [], excludeTypes: [], excludeClasses: [], avlStatuses: ['AVL', 'RAC', 'WL'], pantryOnly: false, wifiOnly: false });

  // Fetch station list on mount & check session storage
  useEffect(() => {
    axios.get(`${API}/trains/stations`).then(r => {
      if (r.data?.stations?.length) setAllStations(r.data.stations);
    }).catch(() => {});

    if (new URLSearchParams(location.search).get('searched') === 'true') {
      const saved = sessionStorage.getItem('trainSearchState');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.from) setFrom(parsed.from);
          if (parsed.to) setTo(parsed.to);
          if (parsed.date) setDate(parsed.date);
          if (parsed.passengers) setPassengers(parsed.passengers);
          if (parsed.classCode) setClassCode(parsed.classCode);
          if (parsed.trains && parsed.trains.length > 0) {
            setTrains(parsed.trains);
            setSearched(true);
          }
        } catch (e) {}
      }
    }
  }, []);

  // Listen to browser Back button resolving ?searched=true back to normal
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.get('searched')) {
      setSearched(false);
      setFrom(null);
      setTo(null);
    } else if (trains.length > 0) {
      setSearched(true);
    }
  }, [location.search, trains.length]);

  const swap = () => { const t = from; setFrom(to); setTo(t); };

  const search = async () => {
    if (!from || !to) { toast.error('Please select both From and To stations'); return; }
    if (from.code === to.code) { toast.error('Origin and destination cannot be same'); return; }
    setLoading(true); setSearched(true);
    navigate('?searched=true');
    try {
      const r = await axios.get(`${API}/trains/search`, { params: { from: from.code, to: to.code, date, class: classCode } });
      const newTrains = r.data.trains || [];
      setTrains(newTrains);
      sessionStorage.setItem('trainSearchState', JSON.stringify({
        from: from,
        to: to,
        date: date,
        passengers: passengers,
        classCode: classCode,
        trains: newTrains
      }));
    } catch (error) {
      console.error("Error searching trains:", error);
      toast.error("Failed to fetch trains. Please try again.");
      setTrains([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (type, value) => {
    if (type === 'reset') { setFilters({ depSlots: [], excludeTypes: [], excludeClasses: [], avlStatuses: ['AVL', 'RAC', 'WL'], pantryOnly: false, wifiOnly: false }); return; }
    setFilters(f => {
      if (type === 'depSlot') return { ...f, depSlots: f.depSlots.includes(value) ? f.depSlots.filter(x => x !== value) : [...f.depSlots, value] };
      if (type === 'trainType') return { ...f, excludeTypes: f.excludeTypes.includes(value) ? f.excludeTypes.filter(x => x !== value) : [...f.excludeTypes, value] };
      if (type === 'class') return { ...f, excludeClasses: f.excludeClasses.includes(value) ? f.excludeClasses.filter(x => x !== value) : [...f.excludeClasses, value] };
      if (type === 'avlStatus') return { ...f, avlStatuses: f.avlStatuses.includes(value) ? f.avlStatuses.filter(x => x !== value) : [...f.avlStatuses, value] };
      if (type === 'pantry') return { ...f, pantryOnly: !f.pantryOnly };
      if (type === 'wifi') return { ...f, wifiOnly: !f.wifiOnly };
      return f;
    });
  };

  // Apply filters and sort
  const filteredTrains = trains.filter(t => {
    if (filters.excludeTypes.includes(t.train_type)) return false;
    if (filters.pantryOnly && !t.has_pantry) return false;
    if (filters.wifiOnly && !t.has_wifi) return false;
    if (filters.depSlots.length > 0) {
      const h = parseInt(t.departure_time?.split(':')[0] || '0');
      const slot = h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
      if (!filters.depSlots.includes(slot)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sort === 'departure') return (a.departure_time || '').localeCompare(b.departure_time || '');
    if (sort === 'arrival') return (a.arrival_time || '').localeCompare(b.arrival_time || '');
    if (sort === 'duration') return (a.duration_minutes || 0) - (b.duration_minutes || 0);
    return 0;
  });

  const totalPassengers = passengers.adults + passengers.seniors + passengers.children;

  return (
    <div className="trains-page">
      {/* ── SEARCH FORM ── */}
      <div className="trains-hero">
        <div className="trains-hero-content">
          <h1 className="trains-hero-title">🚂 Book Train Tickets</h1>
          <p className="trains-hero-sub">Search across 14,000+ trains on Indian Railways</p>

          <div className="trains-search-card">
            {/* Row 1: From / Swap / To */}
            <div className="search-row search-row-top">
              <div className="search-field from-field">
                <label className="search-label">FROM</label>
                <StationDropdown value={from} stations={allStations} onSelect={setFrom} onClear={() => setFrom(null)} placeholder="From: Station or City" />
              </div>

              <button className="swap-btn trains-swap" onClick={swap} title="Swap stations">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>

              <div className="search-field to-field">
                <label className="search-label">TO</label>
                <StationDropdown value={to} stations={allStations} onSelect={setTo} onClear={() => setTo(null)} placeholder="To: Station or City" />
              </div>
            </div>

            {/* Row 2: Date + Class */}
            <div className="search-row search-row-bottom">
              <div className="search-field date-field">
                <label className="search-label">DEPARTURE DATE</label>
                <input
                  type="date" className="date-input-train"
                  value={date}
                  min={toISODate(new Date())}
                  max={toISODate(addDays(new Date(), 120))}
                  onChange={e => setDate(e.target.value)}
                />
              </div>
              <div className="search-field pass-field" style={{ position: 'relative' }}>
                <label className="search-label">PASSENGERS</label>
                <button className="passengers-btn" onClick={() => setShowPassPanel(p => !p)}>
                  {totalPassengers} Passenger{totalPassengers !== 1 ? 's' : ''}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M19 9l-7 7-7-7" /></svg>
                </button>
                {showPassPanel && (
                  <div className="passengers-panel">
                    {[['Adults (12+)', 'adults', 1, 6], ['Senior Citizens (60+)', 'seniors', 0, 6], ['Children (5–11)', 'children', 0, 6], ['Infants (Under 5)', 'infants', 0, passengers.adults]].map(([label, key, min, max]) => (
                      <div key={key} className="pass-row">
                        <div>
                          <span className="pass-label">{label}</span>
                          {key === 'infants' && <span className="pass-note green" style={{ display: 'block' }}>Free (No berth)</span>}
                        </div>
                        <div className="pass-counter">
                          <button disabled={passengers[key] <= min} onClick={() => setPassengers(p => ({ ...p, [key]: Math.max(min, p[key] - 1) }))}>−</button>
                          <span>{passengers[key]}</span>
                          <button disabled={(key !== 'infants' && totalPassengers >= 6) || (key === 'infants' && passengers.infants >= passengers.adults)} onClick={() => setPassengers(p => ({ ...p, [key]: p[key] + 1 }))}>+</button>
                        </div>
                      </div>
                    ))}
                    <p className="pass-note">Max 6 passengers per booking (IRCTC rule)</p>
                    {passengers.seniors > 0 && <p className="pass-note green">Senior citizen discount: 40% (men) / 50% (women) on base fare</p>}
                    <button className="pass-done-btn" onClick={() => setShowPassPanel(false)}>Done</button>
                  </div>
                )}
              </div>

              <div className="search-field class-field">
                <label className="search-label">CLASS</label>
                <select className="class-select" value={classCode} onChange={e => setClassCode(e.target.value)}>
                  <option value="ALL">All Classes</option>
                  <option value="1A">1A — First AC (Highest Fare)</option>
                  <option value="2A">2A — AC 2 Tier</option>
                  <option value="3A">3A — AC 3 Tier</option>
                  <option value="SL">SL — Sleeper Class</option>
                  <option value="CC">CC — AC Chair Car</option>
                  <option value="EC">EC — Executive Chair Car</option>
                  <option value="2S">2S — Second Sitting</option>
                </select>
              </div>

              <button className="trains-search-btn inline-search-btn" onClick={search}>
                <span>🔍</span> SEARCH
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* ── RESULTS ── */}
      {searched && (
        <div className="trains-results-layout">
          {/* Sticky header */}
          <div className="trains-results-header">
            <div className="results-summary">
              <span>{from?.code} → {to?.code}</span>
              <span className="sep">|</span>
              <span>{formatDate(date)}</span>
              <span className="sep">|</span>
              <span>{totalPassengers} Passenger{totalPassengers !== 1 ? 's' : ''}</span>
              {from && to && <button className="modify-search-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>✏️ Modify Search</button>}
            </div>
            <DateSlider selectedDate={date} onDateChange={(d) => { setDate(d); search(); }} trainCounts={{}} />
          </div>

          <div className="trains-results-body">
            {/* Filter Sidebar */}
            <div className="trains-sidebar">
              <FilterPanel filters={filters} onChange={handleFilter} />
            </div>

            {/* Main results */}
            <div className="trains-main">
              {/* Sort row */}
              <div className="sort-row">
                <span className="results-count">{loading ? '...' : `${filteredTrains.length} Trains Found`}</span>
                <div className="sort-tabs">
                  {[['departure', 'Departure'], ['arrival', 'Arrival'], ['duration', 'Duration']].map(([key, label]) => (
                    <button key={key} className={`sort-tab ${sort === key ? 'active' : ''}`} onClick={() => setSort(key)}>{label}</button>
                  ))}
                </div>
              </div>

              {/* Concurrent booking badge */}
              {!loading && filteredTrains.length > 0 && (
                <div className="concurrent-badge">
                  ⚠️ {5 + Math.floor(Math.random() * 8)} people are currently booking trains for this route — Book now to secure your berth!
                </div>
              )}

              {/* Loading skeletons */}
              {loading && [1, 2, 3].map(i => <SkeletonCard key={i} />)}

              {/* No results */}
              {!loading && filteredTrains.length === 0 && (
                <div className="no-trains">
                  <div className="no-trains-icon">🚂</div>
                  <h3>No Trains Found</h3>
                  <p>No trains found between <strong>{from?.code}</strong> and <strong>{to?.code}</strong> on <strong>{formatDate(date)}</strong>.</p>
                  <p>Try different stations or adjacent dates.</p>
                </div>
              )}

              {/* Train cards */}
              {!loading && filteredTrains.map(train => (
                <TrainCard key={train._id || train.train_number} train={train} selectedDate={date} passengers={passengers} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Landing state when not yet searched */}
      {!searched && (
        <div className="trains-landing">
          <div className="trains-landing-cards">
            <div className="trains-info-card">
              <div className="tic-icon">⚡</div>
              <div className="tic-title">Instant Confirmation</div>
              <div className="tic-desc">Get instant booking confirmation on all AC classes</div>
            </div>
            <div className="trains-info-card">
              <div className="tic-icon">🎫</div>
              <div className="tic-title">E-Ticket via SMS & Email</div>
              <div className="tic-desc">Digital ticket sent to your phone and email instantly</div>
            </div>
            <div className="trains-info-card">
              <div className="tic-icon">📅</div>
              <div className="tic-title">Book 120 Days Ahead</div>
              <div className="tic-desc">Plan your journey up to 4 months in advance</div>
            </div>
            <div className="trains-info-card">
              <div className="tic-icon">🔒</div>
              <div className="tic-title">100% Secure Payments</div>
              <div className="tic-desc">UPI, Cards, NetBanking — all payment modes supported</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
