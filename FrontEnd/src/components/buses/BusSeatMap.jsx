import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import './BusSeatMap.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function BusSeatMap({ bus, journeyDate, searchParams }) {
  const navigate = useNavigate();
  const [seats, setSeats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Selections
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [boarding, setBoarding] = useState(bus.boarding_points[0]);
  const [dropping, setDropping] = useState(bus.dropping_points[bus.dropping_points.length - 1]);

  useEffect(() => {
    fetchSeats();
  }, [bus._id, journeyDate]);

  const fetchSeats = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/buses/${bus._id}/seats?date=${journeyDate}`);
      if (res.data?.success) {
        setSeats(res.data.seats);
      }
    } catch (err) {
      toast.error('Failed to load seat map');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seatNo, seatObj) => {
    if (seatObj.status !== 'available') return;
      
    if (selectedSeats.find(s => s.seat_no === seatNo)) {
       // Deselect
       setSelectedSeats(selectedSeats.filter(s => s.seat_no !== seatNo));
    } else {
       // Select
       if (selectedSeats.length >= 6) {
           toast.error('Maximum 6 seats allowed per booking');
           return;
       }
       setSelectedSeats([...selectedSeats, seatObj]);
    }
  };

  const calculateSubtotal = () => {
     return selectedSeats.reduce((acc, curr) => acc + curr.price, 0);
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }
    
    navigate('/bus-booking', {
      state: {
        bus,
        journeyDate,
        selectedSeats,
        boarding,
        dropping,
        searchParams
      }
    });
  };

  if (loading || !seats) {
    return (
        <div className="bsm-loading">
            <LoadingSpinner />
            <p>Loading live seat map...</p>
        </div>
    );
  }

  // Render Logic based on layout_type
  const renderDeck = (deckType) => {
    const deckSeats = Object.values(seats).filter(s => s.deck === deckType);
    if (deckSeats.length === 0) return null;

    // Sorting by seat_no numerically or alphabetically helps keep flow logical
    // We assume seat numbers returned by backend naturally increment per row (1, 2, 3...)
    const sortedSeats = [...deckSeats].sort((a,b) => {
       const numA = parseInt(a.seat_no.replace(/\D/g,'')) || 0;
       const numB = parseInt(b.seat_no.replace(/\D/g,'')) || 0;
       return numA - numB;
    });

    const isSleeper = bus.layout_type.includes('sleeper');
    const is2Plus1 = bus.layout_type.startsWith('2+1');
    const is2Plus2 = bus.layout_type.startsWith('2+2');
    
    // Determine seats per row and Left/Right splits
    let seatsPerRow = 4;
    let leftCount = 2;
    let rightCount = 2;

    if (is2Plus1) {
       seatsPerRow = 3;
       leftCount = 2; // e.g. Left has double berth, Right has single
       rightCount = 1;
    } else if (is2Plus2) {
       seatsPerRow = 4;
       leftCount = 2;
       rightCount = 2;
    } else {
       // fallback
       seatsPerRow = 4;
       leftCount = 2; rightCount = 2;
    }

    const totalRows = Math.ceil(sortedSeats.length / seatsPerRow);
    const rows = [];
    
    for (let r = 0; r < totalRows; r++) {
       const rowSeats = sortedSeats.slice(r * seatsPerRow, (r + 1) * seatsPerRow);
       
       const leftSeats = rowSeats.slice(0, leftCount);
       const rightSeats = rowSeats.slice(leftCount);

       rows.push({ left: leftSeats, right: rightSeats });
    }

    const renderSeat = (s) => {
        const isSelected = selectedSeats.find(ss => ss.seat_no === s.seat_no);
        let classes = `seat-btn type-${s.type} status-${s.status}`;
        if (isSelected) classes += ' selected';
        if (s.gender === 'ladies') classes += ' ladies-only';
        
        return (
           <div 
             key={s.seat_no} 
             className={classes}
             onClick={() => handleSeatClick(s.seat_no, s)}
             title={`Seat ${s.seat_no} | ₹${s.price} | ${s.status === 'available' && s.gender === 'ladies' ? '(Ladies Recommended)' : s.status}`}
           >
              <div className="seat-pillow"></div>
           </div>
        );
    };

    return (
      <div className="deck-container">
         <h4 className="deck-title">{deckType === 'lower' ? 'Lower Deck' : 'Upper Deck'}</h4>
         <div className={`bus-floor layout-${bus.layout_type.replace('+','-')}`}>
            {deckType === 'lower' && <div className="steering-wheel"></div>}
            
            <div className="bus-rows-container">
               {rows.map((rowObj, i) => (
                  <div key={i} className="bus-seat-row">
                     <div className="row-side left-side">
                        {rowObj.left.map(s => renderSeat(s))}
                     </div>
                     
                     {/* The explicitly defined aisle! */}
                     <div className="bus-aisle"></div>
                     
                     <div className="row-side right-side">
                        {rowObj.right.map(s => renderSeat(s))}
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="bus-seat-map">
       <div className="bsm-left">
           {/* Legends */}
           <div className="bsm-legends">
               <div className="legend-item"><div className="seat-box available"></div> Available</div>
               <div className="legend-item"><div className="seat-box unavailable"></div> Unavailable</div>
               <div className="legend-item"><div className="seat-box ladies"></div> Ladies</div>
               <div className="legend-item"><div className="seat-box selected"></div> Selected</div>
           </div>
           
           <div className="bsm-decks">
               {renderDeck('lower')}
               {renderDeck('upper')}
           </div>
       </div>

       {/* Selection Panel */}
       <div className="bsm-right">
           <div className="bsm-board-drop">
               <div className="bd-field">
                   <label>BOARDING POINT</label>
                   <select 
                      value={boarding.terminal} 
                      onChange={(e) => setBoarding(bus.boarding_points.find(p => p.terminal === e.target.value))}
                   >
                       {bus.boarding_points.map((p, i) => (
                          <option key={i} value={p.terminal}>{p.time} - {p.terminal_name}</option>
                       ))}
                   </select>
               </div>
               <div className="bd-field">
                   <label>DROPPING POINT</label>
                   <select 
                      value={dropping.terminal_name} 
                      onChange={(e) => setDropping(bus.dropping_points.find(p => p.terminal_name === e.target.value))}
                   >
                       {bus.dropping_points.map((p, i) => (
                          <option key={i} value={p.terminal_name}>{p.time} - {p.terminal_name}</option>
                       ))}
                   </select>
               </div>
           </div>

           {selectedSeats.length > 0 ? (
               <div className="bsm-summary">
                   <div className="bsm-seats-list">
                       Selected Seats: <strong>{selectedSeats.map(s => s.seat_no).join(', ')}</strong>
                   </div>
                   <div className="bsm-amount-row">
                       <span className="amt-label">Basic Amount</span>
                       <span className="amt-value">₹{calculateSubtotal()}</span>
                   </div>
                   <hr />
                   <button className="bsm-continue-btn" onClick={handleContinue}>
                       Proceed to book
                   </button>
               </div>
           ) : (
               <div className="bsm-empty-state">
                   Click on an Available seat to proceed with your transaction.
               </div>
           )}
       </div>
    </div>
  );
}
