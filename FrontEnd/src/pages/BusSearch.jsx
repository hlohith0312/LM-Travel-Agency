import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import '../styles/BusSearch.css';
import BusSeatMap from '../components/buses/BusSeatMap';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function formatTime(t) {
  // Format HH:MM to 12h format
  if (!t) return '';
  const [h, m] = t.split(':');
  let hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${m} ${ampm}`;
}

function getDurationStr(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

export default function BusSearch() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const dateStr = searchParams.get('date');
  const passengers = parseInt(searchParams.get('passengers') || '1');

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Date Slider Math
  const baseDate = new Date(dateStr);
  const [currentDate, setCurrentDate] = useState(baseDate);

  // Filters
  const [selectedBusTypes, setSelectedBusTypes] = useState([]);
  const [selectedOperators, setSelectedOperators] = useState([]);
  
  // Expanded Seat Maps
  const [expandedBus, setExpandedBus] = useState(null);

  useEffect(() => {
    fetchBuses(currentDate);
  }, [from, to, currentDate]);

  const fetchBuses = async (d) => {
    if (!from || !to) return;
    setLoading(true);
    setExpandedBus(null);
    try {
      const formattedDate = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const res = await axios.get(`${API}/buses/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${formattedDate}`);
      if (res.data?.success) {
        setBuses(res.data.buses);
      } else {
        setBuses([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load buses");
      setBuses([]);
    } finally {
      setLoading(false);
    }
  };

  const generateDateSlider = () => {
    const dates = [];
    for (let i = -3; i <= 3; i++) {
        const temp = new Date(currentDate);
        temp.setDate(temp.getDate() + i);
        // Ensure we don't pick past dates relative to real today
        const today = new Date();
        today.setHours(0,0,0,0);
        if (temp >= today) {
            dates.push(temp);
        }
    }
    return dates;
  };

  // Filter Logic
  const filteredBuses = buses.filter(b => {
      let typeMatch = selectedBusTypes.length === 0 || (
          (selectedBusTypes.includes('AC') && b.is_ac) ||
          (selectedBusTypes.includes('Non-AC') && !b.is_ac) ||
          (selectedBusTypes.includes('Sleeper') && b.layout_type.includes('sleeper')) ||
          (selectedBusTypes.includes('Seater') && b.layout_type.includes('seater'))
      );
      let opMatch = selectedOperators.length === 0 || selectedOperators.includes(b.operator.name);
      return typeMatch && opMatch;
  });

  const uniqueOperators = [...new Set(buses.map(b => b.operator.name))];

  return (
    <div className="bus-results-page">
      {/* Header Summary */}
      <div className="brp-header">
        <div className="brp-header-content">
          <h1>{from} <span>→</span> {to}</h1>
          <p>{currentDate.toDateString()} | {passengers} Passenger(s)</p>
          <button className="brp-modify-btn" onClick={() => navigate('/buses')}>Modify</button>
        </div>
      </div>

      <div className="brp-layout">
        {/* Sidebar Filters */}
        <aside className="brp-sidebar">
          <div className="filter-group">
            <h3>BUS TYPES</h3>
            {['AC', 'Non-AC', 'Sleeper', 'Seater'].map(type => (
              <label key={type} className="filter-checkbox">
                <input 
                  type="checkbox" 
                  checked={selectedBusTypes.includes(type)}
                  onChange={(e) => {
                    if (e.target.checked) setSelectedBusTypes([...selectedBusTypes, type]);
                    else setSelectedBusTypes(selectedBusTypes.filter(t => t !== type));
                  }}
                />
                <span>{type}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h3>OPERATORS</h3>
            {uniqueOperators.map(op => (
              <label key={op} className="filter-checkbox">
                <input 
                  type="checkbox" 
                  checked={selectedOperators.includes(op)}
                  onChange={(e) => {
                    if (e.target.checked) setSelectedOperators([...selectedOperators, op]);
                    else setSelectedOperators(selectedOperators.filter(o => o !== op));
                  }}
                />
                <span title={op}>{op.length > 20 ? op.substring(0, 20) + '...' : op}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Main List */}
        <div className="brp-main">
          {/* Date Slider */}
          <div className="brp-date-slider">
             {generateDateSlider().map((d, i) => (
                <div 
                  key={i} 
                  className={`brp-date-box ${d.getTime() === currentDate.getTime() ? 'active' : ''}`}
                  onClick={() => setCurrentDate(d)}
                >
                  <div className="bdb-month">{d.toLocaleDateString('en-US', { month: 'short' })}</div>
                  <div className="bdb-day">{d.getDate()}</div>
                  <div className="bdb-weekday">{d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                </div>
             ))}
          </div>

          {loading ? (
            <div className="brp-loading">
              <LoadingSpinner />
              <p>Searching for the best bus routes covering {from} to {to}...</p>
            </div>
          ) : filteredBuses.length === 0 ? (
            <div className="brp-no-results">
               <h3>No buses found for this date.</h3>
               <p>Please try altering your dates or filters.</p>
            </div>
          ) : (
            <div className="brp-list">
              <div className="brp-list-header">
                 <span>{filteredBuses.length} Buses Found</span>
                 <div className="brp-sort">
                    Sort by: <strong>Relevance</strong>
                 </div>
              </div>

              {filteredBuses.map(bus => (
                <div key={bus._id} className="bus-card-wrapper">
                    <div className="bus-card">
                      <div className="bc-top">
                        <div className="bc-operator-details">
                            <h3>{bus.operator.name} {bus.operator.isPrime && <span className="bc-prime-badge">PRIME</span>}</h3>
                            <p className="bc-bus-type">{bus.bus_type}</p>
                        </div>
                        <div className="bc-timings">
                            <div className="bc-time-col">
                                <span className="bc-time">{formatTime(bus.departure_time)}</span>
                                <span className="bc-loc">{bus.boarding_points[0]?.terminal_name || from}</span>
                            </div>
                            <div className="bc-duration">
                                <span className="bc-dur-text">{getDurationStr(bus.duration_mins)}</span>
                                <div className="bc-dur-line"></div>
                            </div>
                            <div className="bc-time-col">
                                <span className="bc-time">{formatTime(bus.arrival_time)} {bus.arrives_next_day > 0 && <span className="bc-next-day">+{bus.arrives_next_day}d</span>}</span>
                                <span className="bc-loc">{bus.dropping_points[0]?.terminal_name || to}</span>
                            </div>
                        </div>
                        <div className="bc-rating-col">
                            <div className="bc-rating-badge star-5">★ {bus.operator.averageRating}</div>
                            <div className="bc-reviews">{bus.operator.totalReviews.toLocaleString()} ratings</div>
                        </div>
                        <div className="bc-price-col">
                            <span className="bc-price-label">Starts at</span>
                            <span className="bc-price">₹{bus.cheapest_seat}</span>
                            <span className="bc-seats-left">{bus.inventory.available} Seats available</span>
                            {bus.inventory.available <= 5 && <span className="bc-hurry">Hurry, selling out!</span>}
                        </div>
                      </div>

                      <div className="bc-bottom">
                         <div className="bc-amenities">
                            {bus.amenities.slice(0, 4).map((a, i) => (
                                <span key={i} className="bc-amenity-pill" title={a}>
                                    {a.includes('Wif') ? '📶 ' : a.includes('Water') ? '💧 ' : a.includes('Track') ? '📍 ' : '✨ '}{a}
                                </span>
                            ))}
                         </div>
                         <button 
                            className="bc-view-seats-btn"
                            onClick={() => setExpandedBus(expandedBus === bus._id ? null : bus._id)}
                         >
                            {expandedBus === bus._id ? 'Hide Seats ▲' : 'View Seats ▼'}
                         </button>
                      </div>
                    </div>

                    {/* Seat Map Expansion */}
                    {expandedBus === bus._id && (
                        <div className="bc-seat-map-container">
                             <BusSeatMap 
                                bus={bus} 
                                journeyDate={`${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2,'0')}-${String(currentDate.getDate()).padStart(2,'0')}`} 
                                searchParams={{ from, to, passengers }}
                             />
                        </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
