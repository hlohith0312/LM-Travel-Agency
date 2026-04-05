import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PromoCodeInput from '../components/booking/PromoCodeInput';
import '../styles/BusBooking.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function BusBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const state = location.state;
  const bus = state?.bus;
  const selectedSeats = state?.selectedSeats || [];
  const journeyDate = state?.journeyDate;
  const boarding = state?.boarding;
  const dropping = state?.dropping;
  const searchParams = state?.searchParams;

  const [step, setStep] = useState(1); // 1 = Passenger Details, 2 = Pay
  
  // Passenger Forms State
  const [passengers, setPassengers] = useState(
    selectedSeats.map(s => ({
      seat_no: s.seat_no,
      first_name: '',
      last_name: '',
      gender: s.gender === 'ladies' ? 'Female' : 'Male', // Default to restricted if ladies seat
      age: ''
    }))
  );

  const [contact, setContact] = useState({
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [wantInsurance, setWantInsurance] = useState(true);
  
  // Payment States
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ num: '', name: '', expiry: '', cvv: '' });
  
  // Timer State (10:00)
  const [timeLeft, setTimeLeft] = useState(600);
  
  // Promo Code State
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');

  useEffect(() => {
    if (!state) {
        navigate('/buses');
    }
  }, [state, navigate]);

  useEffect(() => {
    if (timeLeft <= 0) {
        toast.error("Session expired!");
        navigate('/buses');
        return;
    }
    const timerId = setInterval(() => {
        setTimeLeft(t => t - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, navigate]);

  if (!state) return null;

  const handlePassengerChange = (index, field, value) => {
    const newPass = [...passengers];
    newPass[index][field] = value;
    setPassengers(newPass);
  };

  // Pricing Logic
  const baseFare = selectedSeats.reduce((acc, curr) => acc + curr.price, 0);
  const operatorCharge = Math.round(baseFare * 0.05); // 5%
  const gst = Math.round((baseFare + operatorCharge) * 0.05); // 5% GST
  const insurance = wantInsurance ? 29 * selectedSeats.length : 0;
  const originalTotalFare = baseFare + operatorCharge + gst + insurance;
  const totalFare = Math.max(0, originalTotalFare - couponDiscount);

  const handleNextStep = () => {
     // Validate
     for (const p of passengers) {
         if (!p.first_name || !p.last_name || !p.age || !p.gender) {
             toast.error(`Please fill all details for Seat ${p.seat_no}`);
             return;
         }
         if (p.age < 1 || p.age > 100) {
             toast.error(`Invalid age for Seat ${p.seat_no}`);
             return;
         }
     }
     if (!contact.email || !contact.phone) {
         toast.error("Please provide contact details");
         return;
     }
     setStep(2);
     window.scrollTo(0,0);
  };

  const handlePay = async () => {
      if (!user) {
          toast.error("Please log in to complete your booking.");
          return navigate('/login');
      }
      try {
          const payload = {
              bus_id: bus._id,
              journey_date: journeyDate,
              passengers,
              boarding_point: {
                 terminal_name: boarding.terminal_name,
                 time: boarding.time
              },
              dropping_point: {
                 terminal_name: dropping.terminal_name,
                 time: dropping.time
              },
              contact_details: contact,
              pricing: {
                 base_fare: baseFare,
                 operator_service_charge: operatorCharge,
                 gst,
                 insurance,
                 discount: couponDiscount,
                 total_paid: totalFare
              },
              payment_method: paymentMethod,
              coupon_code: appliedCoupon // Attached for backend vault validation
          };
          
          const res = await axios.post(`${API}/buses/book`, payload, {
              headers: { Authorization: `Bearer ${localStorage.getItem('lmt_token')}` }
          });
          
          if (res.data?.success) {
              toast.success("Ticket Booked Successfully!");
              navigate(`/buses/ticket-status?pnr=${res.data.booking.pnr}&bid=${res.data.booking.booking_id}`);
          }

      } catch (err) {
          const msg = err.response?.data?.error || "Booking failed";
          toast.error(msg);
          if (err.response?.status === 401 || msg.includes('token')) {
              navigate('/login');
          }
      }
  };

  const timerMins = Math.floor(timeLeft / 60);
  const timerSecs = String(timeLeft % 60).padStart(2,'0');

  return (
    <div className="bus-booking-page">
      <div className="bbp-header">
         <div className="bbp-container">
            <h2>{bus.operator.name}</h2>
            <div className="bbp-route-info">
               <span>{searchParams.from} → {searchParams.to}</span>
               <span>|</span>
               <span>{journeyDate}</span>
            </div>
         </div>
      </div>

      <div className="bbp-body bbp-container">
         <div className="bbp-main">
            {step === 1 && (
                <>
                   <div className="bbp-timer-banner">
                       Session expires in <strong>{timerMins}:{timerSecs}</strong>. Please complete booking.
                   </div>
                   
                   <div className="bbp-section">
                       <h3>Passenger Details</h3>
                       {passengers.map((p, i) => {
                           const originalSeat = selectedSeats.find(s => s.seat_no === p.seat_no);
                           return (
                             <div key={i} className="passenger-form">
                                <h4>Seat {p.seat_no} {originalSeat.gender === 'ladies' && <span className="bbp-restricted">Ladies Quota</span>}</h4>
                                <div className="pf-grid">
                                    <input 
                                       type="text" placeholder="First Name" 
                                       value={p.first_name} onChange={(e) => handlePassengerChange(i, 'first_name', e.target.value)}
                                    />
                                    <input 
                                       type="text" placeholder="Last Name" 
                                       value={p.last_name} onChange={(e) => handlePassengerChange(i, 'last_name', e.target.value)}
                                    />
                                    <select 
                                       value={p.gender} onChange={(e) => handlePassengerChange(i, 'gender', e.target.value)}
                                       disabled={originalSeat.gender === 'ladies'}
                                    >
                                       <option value="Male">Male</option>
                                       <option value="Female">Female</option>
                                    </select>
                                    <input 
                                       type="number" placeholder="Age" min="1" max="100"
                                       value={p.age} onChange={(e) => handlePassengerChange(i, 'age', e.target.value)}
                                    />
                                </div>
                             </div>
                           )
                       })}
                   </div>

                   <div className="bbp-section">
                       <h3>Contact Details</h3>
                       <p className="bbp-subtext">Your ticket will be sent to these details</p>
                       <div className="pf-grid">
                           <input 
                               type="email" placeholder="Email ID" 
                               value={contact.email} onChange={(e) => setContact({...contact, email: e.target.value})}
                           />
                           <input 
                               type="text" placeholder="Phone Number" 
                               value={contact.phone} onChange={(e) => setContact({...contact, phone: e.target.value})}
                           />
                       </div>
                   </div>

                   <div className="bbp-insurance-banner">
                       <label className="ib-checkbox">
                           <input 
                              type="checkbox" 
                              checked={wantInsurance} 
                              onChange={(e) => setWantInsurance(e.target.checked)} 
                           />
                           <div className="ib-text">
                               <strong>ICICI Lombard Travel Insurance</strong>
                               <p>Secure your trip with coverage up to ₹5,00,000 against personal accident, loss of baggage, and medical emergencies. (+₹29/passenger)</p>
                           </div>
                       </label>
                   </div>

                   <button className="bbp-next-btn" onClick={handleNextStep}>Continue to Pay ₹{originalTotalFare}</button>
                </>
            )}

            {step === 2 && (
                <div className="bbp-section">
                   <h3>Review & Pay</h3>
                   <div className="bbp-secure-badge mb-4">🔒 Secured by 256-bit SSL Encryption</div>

                   <PromoCodeInput
                     bookingType="bus"
                     baseFare={originalTotalFare}
                     operatorName={bus.operator.name}
                     paymentMethod={paymentMethod}
                     onDiscountApplied={(discount, code) => {
                       setCouponDiscount(discount);
                       setAppliedCoupon(code);
                     }}
                   />

                   {/* Method selector */}
                   <div className="bbp-pay-methods">
                     {[
                       { key: 'UPI', icon: '📱', label: 'UPI' },
                       { key: 'Credit Card', icon: '💳', label: 'Credit Card' },
                       { key: 'Debit Card', icon: '🏦', label: 'Debit Card' },
                       { key: 'Net Banking', icon: '🖥️', label: 'Net Banking' },
                       { key: 'Wallet', icon: '👛', label: 'Wallet' },
                     ].map(m => (
                       <div key={m.key} className={`bbp-pay-method ${paymentMethod === m.key ? 'selected' : ''}`} onClick={() => setPaymentMethod(m.key)}>
                         <span>{m.icon}</span><span>{m.label}</span>
                       </div>
                     ))}
                   </div>

                   {/* UPI */}
                   {paymentMethod === 'UPI' && (
                     <div className="bbp-pay-form">
                       <input className="bbp-input" placeholder="Enter UPI ID (e.g. name@upi)" value={upiId} onChange={e => setUpiId(e.target.value)} />
                       <div className="bbp-upi-apps">
                         {['GPay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay'].map(app => (
                           <button key={app} type="button" className="bbp-upi-app" onClick={() => setUpiId(`user@${app.toLowerCase()}`)}>{app}</button>
                         ))}
                       </div>
                     </div>
                   )}

                   {/* Card */}
                   {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
                     <div className="bbp-pay-form">
                       <input className="bbp-input" placeholder="Card Number (16 digits)" maxLength={16} value={card.num} onChange={e => setCard(c => ({ ...c, num: e.target.value.replace(/\D/g, '') }))} />
                       <input className="bbp-input" placeholder="Cardholder Name" value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} />
                       <div className="bbp-card-row">
                         <input className="bbp-input" placeholder="MM/YY" maxLength={5} value={card.expiry} onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))} />
                         <input className="bbp-input" placeholder="CVV" type="password" maxLength={3} value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, '') }))} />
                       </div>
                     </div>
                   )}

                   {/* Net Banking / Wallet */}
                   {(paymentMethod === 'Net Banking' || paymentMethod === 'Wallet') && (
                     <div className="bbp-pay-form">
                       <select className="bbp-select">
                         {paymentMethod === 'Net Banking' ? ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'Bank of Baroda'].map(b => <option key={b}>{b} Net Banking</option>) : ['Paytm Wallet', 'Amazon Pay Balance', 'PhonePe Wallet', 'Mobikwik'].map(b => <option key={b}>{b}</option>)}
                       </select>
                     </div>
                   )}

                   <div className="bbp-btn-row">
                     <button className="bbp-back-btn-new" onClick={() => setStep(1)}>← Back</button>
                     <button className="bbp-pay-btn-new" onClick={handlePay}>Pay ₹{totalFare} & Book Ticket</button>
                   </div>
                   <p className="bbp-terms">By proceeding, you agree to the <a href="#">Cancellation Policy</a> and <a href="#">Terms of Service</a>.</p>
                </div>
            )}
         </div>

         <aside className="bbp-sidebar">
            <div className="bbp-summary-card">
               <h3>Fare Details</h3>
               <div className="bsc-row"><span className="bsc-label">Base Fare</span><span>₹{baseFare}</span></div>
               <div className="bsc-row"><span className="bsc-label">Operator Charge</span><span>₹{operatorCharge}</span></div>
               <div className="bsc-row"><span className="bsc-label">GST</span><span>₹{gst}</span></div>
               {insurance > 0 && <div className="bsc-row"><span className="bsc-label">Travel Insurance</span><span>₹{insurance}</span></div>}
               {couponDiscount > 0 && <div className="bsc-row text-green-600 font-bold"><span className="bsc-label">Promo Discount</span><span>-₹{couponDiscount}</span></div>}
               <hr />
               <div className="bsc-row bsc-total"><span className="bsc-label">Total Amount</span><span>₹{totalFare}</span></div>
            </div>

            <div className="bbp-points-card">
               <h3>Boarding & Dropping</h3>
               <div className="bd-point">
                  <div className="bd-time">{boarding.time}</div>
                  <div className="bd-loc">{boarding.terminal_name}</div>
               </div>
               <div className="bd-point bd-dropping">
                  <div className="bd-time">{dropping.time}</div>
                  <div className="bd-loc">{dropping.terminal_name}</div>
               </div>
            </div>

            <div className="bbp-cancellation-card">
               <h3>Cancellation Policy ({bus.operator.cancellationPolicy})</h3>
               <ul className="cancel-list">
                  <li>Between 0 hours to 12 hours: <strong>100% Penalty</strong></li>
                  <li>Between 12 hours to 24 hours: <strong>50% Penalty</strong></li>
                  <li>Between 24 hours to 72 hours: <strong>10% Penalty</strong></li>
               </ul>
            </div>
         </aside>
      </div>
    </div>
  );
}
