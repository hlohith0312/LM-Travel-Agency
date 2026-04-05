import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import '../styles/TrainBooking.css';

// ─── COUNTDOWN TIMER ──────────────────────────────────────────────────────────
function SessionTimer({ totalSeconds = 600, onExpire }) {
  const [sec, setSec] = useState(totalSeconds);
  useEffect(() => {
    if (sec <= 0) { onExpire && onExpire(); return; }
    const t = setInterval(() => setSec(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [sec]);
  const m = Math.floor(sec / 60), s = sec % 60;
  const urgent = sec < 120;
  return (
    <div className={`session-timer ${urgent ? 'urgent' : ''}`}>
      ⏱ Session expires in: <strong>{m}:{String(s).padStart(2, '0')}</strong>
      {urgent && ' — Book now!'}
    </div>
  );
}

// ─── STEP PROGRESS ────────────────────────────────────────────────────────────
function StepBar({ step }) {
  const steps = ['Class & Quota', 'Passengers', 'Fare Details', 'Payment'];
  return (
    <div className="tb-stepbar">
      {steps.map((label, i) => {
        const num = i + 1;
        const done = step > num, active = step === num;
        return (
          <div key={num} className="tb-step-wrap">
            {i > 0 && <div className={`tb-step-line ${done ? 'done' : ''}`} />}
            <div className={`tb-step ${done ? 'done' : active ? 'active' : ''}`}>
              {done ? '✓' : num}
            </div>
            <span className={`tb-step-label ${active ? 'active' : ''}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── BOOKING ANIMATION ────────────────────────────────────────────────────────
function BookingAnimation({ email, onDone }) {
  const steps = ['Blocking seats on Indian Railways...', 'Generating your PNR...', `Sending e-ticket to ${email}...`];
  const [cur, setCur] = useState(0);
  const [done, setDone] = useState([]);
  useEffect(() => {
    if (cur >= steps.length) { setTimeout(onDone, 600); return; }
    const t = setTimeout(() => { setDone(d => [...d, cur]); setCur(c => c + 1); }, 1100);
    return () => clearTimeout(t);
  }, [cur]);
  return (
    <div className="tb-anim-overlay">
      <div className="tb-anim-box">
        <div className="tb-anim-spinner" />
        <h2>Processing your booking...</h2>
        <div className="tb-anim-steps">
          {steps.map((s, i) => (
            <div key={i} className={`tb-anim-step ${i <= cur ? 'visible' : ''}`}>
              <span className={`tb-anim-dot ${done.includes(i) ? 'done' : i === cur ? 'spinning' : ''}`}>
                {done.includes(i) ? '✓' : i === cur ? '●' : '○'}
              </span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function TrainBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const state = location.state;
  const train = state?.item;
  const selectedClass = state?.selectedClass;
  const journeyDate = state?.date;
  const passCount = state?.passengers?.adults || 1;
  const seniorCount = state?.passengers?.seniors || 0;
  const childCount = state?.passengers?.children || 0;
  const infantCount = state?.passengers?.infants || 0;

  const urlParams = new URLSearchParams(location.search);
  const step = parseInt(urlParams.get('step')) || 1;

  const handleNextStep = (n) => {
    navigate(`?step=${n}`, { state: location.state });
    window.scrollTo(0, 0);
  };

  const handlePrevStep = () => {
    navigate(-1);
    window.scrollTo(0, 0);
  };

  const [quota, setQuota] = useState('GN');
  const [addInsurance, setAddInsurance] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ num: '', expiry: '', cvv: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [showAnim, setShowAnim] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Travelers
  const totalBerthPassengers = passCount + seniorCount + childCount;
  const totalPassengers = totalBerthPassengers + infantCount;

  const [travelers, setTravelers] = useState(() =>
    Array.from({ length: Math.max(totalPassengers, 1) }).map((_, i) => {
      const isInfant = i >= totalBerthPassengers;
      const isChild = i >= passCount + seniorCount && !isInfant;
      const isSenior = i >= passCount && i < passCount + seniorCount;
      const type = isInfant ? 'Infant (Under 5)' : (isChild ? 'Child (5-11)' : (isSenior ? 'Senior Citizen (60+)' : 'Adult (12+)'));
      
      return {
        title: isInfant ? 'Master' : 'Mr',
        first_name: i === 0 && user ? user.name?.split(' ')[0] || '' : '',
        last_name: i === 0 && user && user.name?.includes(' ') ? user.name.split(' ').slice(1).join(' ') : '',
        age: '', // Never auto-fill age
        gender: 'Male',
        berth_pref: 'No Preference',
        id_type: 'Aadhaar',
        id_number: '',
        isInfant,
        isChild,
        type
      };
    })
  );
  const [contact, setContact] = useState({ email: user?.email || '', phone: user?.phone || '' });

  const [quotas, setQuotas] = useState(() => {
    const gn = selectedClass?.availability || { status: 'N/A', display: 'N/A' };
    const s = gn.status;
    const num = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    
    if (s === 'REGRET') {
       return {
         GN: gn,
         LD: { status: 'WL', display: `WL ${num(5,15)}` },
         SS: { status: 'WL', display: `WL ${num(5,10)}` },
         TQ: { status: 'REGRET', display: 'REGRET' }
       };
    }
    if (s === 'WL') {
       return {
         GN: gn,
         LD: { status: 'RAC', display: `RAC ${num(1,10)}` },
         SS: { status: 'RAC', display: `RAC ${num(1,10)}` },
         TQ: { status: 'WL', display: `WL ${num(15,40)}` }
       };
    }
    if (s === 'RAC') {
       return {
         GN: gn,
         LD: { status: 'AVL', display: `AVL ${num(1,15)}` },
         SS: { status: 'AVL', display: `AVL ${num(1,15)}` },
         TQ: { status: 'WL', display: `WL ${num(5,20)}` }
       };
    }
    return {
       GN: gn,
       LD: { status: 'AVL', display: `AVL ${num(10,30)}` },
       SS: { status: 'AVL', display: `AVL ${num(10,30)}` },
       TQ: { status: 'AVL', display: `AVL ${num(5,15)}` }
    };
  });

  const currentQuotaData = quotas[quota];
  const isSelectedQuotaFull = currentQuotaData?.status === 'REGRET' || currentQuotaData?.status === 'N/A';

  useEffect(() => {
    if (!train || !selectedClass) { navigate('/trains'); return; }
    if (!token) { toast.error('Please login to book'); navigate('/login'); return; }
  }, [train, selectedClass, token]);

  // Enforce Ladies Quota Rules
  useEffect(() => {
    if (quota === 'LD') {
      setTravelers(travelers => travelers.map(t => ({
        ...t,
        gender: 'Female',
        title: (t.title === 'Mr' || t.title === 'Master') ? 'Ms' : t.title
      })));
    }
  }, [quota]);

  if (!train || !selectedClass) return null;

  const fare = selectedClass.fare || {};
  const isTatkal = quota === 'TQ';
  const isSeniorQuota = quota === 'SS';

  // Per-passenger fare computation
  const calcPassFare = (t, idx) => {
    if (t.isInfant) return { base: 0, resv: 0, sf: 0, gst: 0, insurance: 0, total: 0, isSenior: false, isInfant: true };
    const age = parseInt(t.age) || 30;
    const isSenior = age >= 60;
    const isMale = t.gender !== 'Female';
    let base = fare.base || 0;
    if (isSenior) base = Math.round(base * (isMale ? 0.60 : 0.50));
    if (isTatkal) base += fare.tatkalCharge || 0;
    const resv = fare.resv || 0;
    const sf = fare.sf || 0;
    const gst = Math.round((base + sf) * 0.05);
    const insurance = addInsurance ? 35 : 0;
    const total = base + resv + sf + gst + insurance;
    return { base, resv, sf, gst, insurance, total, isSenior };
  };

  const allFares = travelers.map(calcPassFare);
  const grandTotal = allFares.reduce((s, f) => s + f.total, 0) + 49; // ₹49 convenience fee
  const convenience = 49;

  const handleTravelerChange = (idx, field, val) => {
    const u = [...travelers]; u[idx][field] = val; setTravelers(u);
  };

  const submitBooking = async () => {
    if (!token) { toast.error('Please login'); navigate('/login'); return; }
    setLoading(true);
    try {
      const payload = {
        booking_type: 'train',
        item_id: train._id,
        class_type: selectedClass.code,
        item_snapshot: {
          name: `${train.train_number} ${train.train_name}`,
          train_number: train.train_number,
          train_name: train.train_name,
          train_type: train.train_type,
          from_station: train.from_station,
          to_station: train.to_station,
          from_city: train.from_city,
          to_city: train.to_city,
          departure_time: train.departure_time,
          arrival_time: train.arrival_time,
          duration: train.duration,
          distance_km: train.distance_km,
          class_code: selectedClass.code,
          class_name: selectedClass.name,
          quota,
          journey_date: journeyDate,
          from_platform: train.from_platform,
          to_platform: train.to_platform,
        },
        travelers,
        contact,
        travel_date: new Date(journeyDate),
        pricing: {
          base_fare: allFares.reduce((s, f) => s + f.base, 0),
          taxes: allFares.reduce((s, f) => s + f.gst, 0),
          gst: allFares.reduce((s, f) => s + f.gst, 0),
          convenience_fee: convenience,
          total: grandTotal,
          currency: 'INR'
        },
        payment: { method: paymentMethod, upi_id: upiId }
      };
      setShowAnim(true);
      const res = await api.post('/bookings', payload);
      setConfirmedBooking(res.data.booking);
    } catch (err) {
      setShowAnim(false);
      toast.error(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally { setLoading(false); }
  };

  // ── BOOKING ANIMATION ────────────────────────────────────────────────────────
  if (showAnim && !confirmedBooking) {
    return <BookingAnimation email={contact.email} onDone={() => {}} />;
  }
  if (showAnim && confirmedBooking) {
    return <BookingAnimation email={contact.email} onDone={() => { setShowAnim(false); handleNextStep(99); window.scrollTo(0, 0); }} />;
  }

  // ── CONFIRMATION PAGE ────────────────────────────────────────────────────────
  if (step === 99 && confirmedBooking) {
    const bk = confirmedBooking;
    const assignments = bk.item_snapshot?.train_assignments || [];
    const formattedDate = journeyDate ? new Date(journeyDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    return (
      <div className="tb-confirm-page">
        <div className="tb-confirm-card">
          {/* Header */}
          <div className="tb-confirm-header">
            <div className="tb-confirm-check">✓</div>
            <h1>BOOKING CONFIRMED</h1>
            <p>E-ticket sent to <strong>{contact.email}</strong> & SMS to <strong>{contact.phone}</strong></p>
          </div>

          {/* PNR Box */}
          <div className="tb-pnr-box">
            <div className="tb-pnr-label">PNR NUMBER</div>
            <div className="tb-pnr-number" onClick={() => { navigator.clipboard?.writeText(bk.pnr); toast.success('PNR copied!'); }}>
              {bk.pnr} <span className="tb-copy-hint">tap to copy</span>
            </div>
            <div className="tb-booking-id">Booking ID: <strong>{bk.booking_id}</strong></div>
          </div>

          {/* Journey Details */}
          <div className="tb-section">
            <div className="tb-section-title">🚂 JOURNEY DETAILS</div>
            <div className="tb-journey-row">
              <div className="tb-jcol">
                <div className="tb-jtime">{train.departure_time}</div>
                <div className="tb-jcode">{train.from_station}</div>
                <div className="tb-jcity">{train.from_city}</div>
                {train.from_platform && <div className="tb-jpf">Platform {train.from_platform}</div>}
              </div>
              <div className="tb-jmid">
                <div className="tb-jtrain">{train.train_number}</div>
                <div className="tb-jname">{train.train_name}</div>
                <div className="tb-jdur">{train.duration}</div>
                <div className="tb-jline">————🚂————</div>
                <div className="tb-jdate">{formattedDate}</div>
              </div>
              <div className="tb-jcol right">
                <div className="tb-jtime">{train.arrival_time}{train.arrives_next_day > 0 && <span className="tb-nextday">+{train.arrives_next_day}</span>}</div>
                <div className="tb-jcode">{train.to_station}</div>
                <div className="tb-jcity">{train.to_city}</div>
                {train.to_platform && <div className="tb-jpf">Platform {train.to_platform}</div>}
              </div>
            </div>
            <div className="tb-class-quota-badge">
              <span className="tb-cls-badge">{selectedClass.code} — {selectedClass.name}</span>
              <span className="tb-quota-badge">{quota === 'GN' ? 'General (GN)' : quota === 'TQ' ? 'Tatkal (TQ)' : quota === 'LD' ? 'Ladies (LD)' : 'Senior Citizen (SS)'}</span>
            </div>
          </div>

          {/* Passenger Assignments */}
          <div className="tb-section">
            <div className="tb-section-title">👥 PASSENGER DETAILS</div>
            <div className="tb-pass-table">
              <div className="tb-pass-header">
                <span>S.No</span><span>Name</span><span>Age</span><span>Coach</span><span>Berth</span><span>Type</span><span>Status</span>
              </div>
              {travelers.map((t, i) => {
                const assign = assignments[i] || { coach: bk.item_snapshot?.coach || 'B3', berth: 24 + i, berth_type: 'Lower', status: 'CNF' };
                return (
                  <div key={i} className="tb-pass-row">
                    <span>{i + 1}</span>
                    <span>{t.title} {t.first_name} {t.last_name}</span>
                    <span>{t.age}</span>
                    <span className="tb-coach">{assign.coach}</span>
                    <span className="tb-berth">{assign.berth}</span>
                    <span>{assign.berth_type}</span>
                    <span className="tb-cnf">✅ {assign.status}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart Status */}
          <div className="tb-chart-notice">
            📋 <strong>CHART STATUS:</strong> Chart NOT Prepared — Chart is prepared 4 hours before departure. Check berth on station board.
          </div>

          {/* Fare Summary */}
          <div className="tb-section">
            <div className="tb-section-title">💰 PAYMENT DETAILS</div>
            <div className="tb-fare-summary">
              <div className="tb-fs-row"><span>Base Fare ({travelers.length} pax)</span><span>₹{allFares.reduce((s, f) => s + f.base, 0).toLocaleString('en-IN')}</span></div>
              <div className="tb-fs-row"><span>Reservation Charges</span><span>₹{allFares.reduce((s, f) => s + f.resv, 0).toLocaleString('en-IN')}</span></div>
              {allFares[0]?.sf > 0 && <div className="tb-fs-row"><span>Superfast Surcharge</span><span>₹{allFares.reduce((s, f) => s + f.sf, 0).toLocaleString('en-IN')}</span></div>}
              <div className="tb-fs-row"><span>GST (5%)</span><span>₹{allFares.reduce((s, f) => s + f.gst, 0).toLocaleString('en-IN')}</span></div>
              {addInsurance && <div className="tb-fs-row"><span>Travel Insurance</span><span>₹{(35 * travelers.length).toLocaleString('en-IN')}</span></div>}
              <div className="tb-fs-row"><span>Convenience Fee</span><span>₹{convenience}</span></div>
              <div className="tb-fs-row total"><span>Total Paid</span><span>₹{grandTotal.toLocaleString('en-IN')}</span></div>
              <div className="tb-fs-row method"><span>Payment Method</span><span>{paymentMethod}</span></div>
              <div className="tb-loyalty">🎁 +{Math.floor(grandTotal / 100)} LM Travel Points earned!</div>
            </div>
          </div>

          {/* Cancellation Policy */}
          <div className="tb-section">
            <div className="tb-section-title">⚠️ CANCELLATION POLICY (IRCTC RULES)</div>
            <div className="tb-cancel-table">
              <div className="tb-cancel-header"><span>Cancellation Time</span><span>Charge</span><span>Refund</span></div>
              <div className="tb-cancel-row"><span>More than 48 hrs before</span><span>₹{selectedClass.code === 'SL' ? 120 : selectedClass.code === '3A' ? 180 : selectedClass.code === '2A' ? 200 : 240} flat</span><span className="refund-good">~{selectedClass.code === 'SL' ? '85%' : '88%'}</span></div>
              <div className="tb-cancel-row"><span>12–48 hrs before</span><span>25% of fare</span><span className="refund-mid">~75%</span></div>
              <div className="tb-cancel-row"><span>4–12 hrs before</span><span>50% of fare</span><span className="refund-bad">~50%</span></div>
              <div className="tb-cancel-row"><span>Less than 4 hrs / After departure</span><span>No refund</span><span className="refund-no">0%</span></div>
              {isTatkal && <div className="tb-cancel-row tatkal-note"><span colSpan={3}>⚠️ Tatkal tickets: No refund on cancellation (IRCTC rule)</span></div>}
            </div>
          </div>

          {/* Important Info */}
          <div className="tb-important">
            <div className="tb-section-title">📋 IMPORTANT INFORMATION</div>
            <ul>
              <li>• Carry Aadhaar / Voter ID / Passport as identity proof during travel</li>
              <li>• Download or print your e-ticket before boarding</li>
              <li>• Chart is prepared up to 4 hours before scheduled departure</li>
              <li>• For cancellation: visit IRCTC or call 139</li>
              {addInsurance && <li>• Travel Insurance Policy No: INS-{bk.booking_id?.slice(-6)}</li>}
            </ul>
          </div>

          {/* Actions */}
          <div className="tb-confirm-actions">
            <button className="tb-btn-primary" onClick={() => navigate('/my-bookings')}>View My Bookings</button>
            <button className="tb-btn-secondary" onClick={() => navigate('/trains/pnr-status')}>Check PNR Status</button>
            <button className="tb-btn-outline" onClick={() => navigate('/')}>Back to Home</button>
          </div>
        </div>
      </div>
    );
  }



  // Quota Selector
  return (
    <div className="tb-page">
      {/* Step Bar */}
      <div className="tb-header">
        <div className="tb-header-inner">
          <div className="tb-header-title">🚂 Train Booking</div>
          <StepBar step={step} />
          <SessionTimer totalSeconds={600} onExpire={() => { toast.error('Session expired. Please search again.'); navigate('/trains'); }} />
        </div>
      </div>

      <div className="tb-layout">
        <div className="tb-main">

          {step === 1 && (
            <div className="tb-card">
              <div className="tb-train-summary">
                <div className="tb-ts-head">
                  <span className="tb-ts-num">{train.train_number}</span>
                  <span className="tb-ts-name">{train.train_name}</span>
                  <span className="tb-ts-type">{train.train_type}</span>
                </div>
                <div className="tb-ts-journey">
                  <div>
                    <div className="tb-ts-time">{train.departure_time}</div>
                    <div className="tb-ts-station">{train.from_station}</div>
                    <div className="tb-ts-city">{train.from_city}</div>
                  </div>
                  <div className="tb-ts-mid">
                    <div className="tb-ts-dur">{train.duration}</div>
                    <div className="tb-ts-line">——🚂——</div>
                    <div className="tb-ts-dist">{train.distance_km} km</div>
                  </div>
                  <div className="right">
                    <div className="tb-ts-time">{train.arrival_time}</div>
                    <div className="tb-ts-station">{train.to_station}</div>
                    <div className="tb-ts-city">{train.to_city}</div>
                  </div>
                </div>
                <div className="tb-ts-date">📅 {journeyDate ? new Date(journeyDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}</div>
                
                <div className="tb-ts-features" style={{ marginTop: '16px', display: 'flex', gap: '15px', flexWrap: 'wrap', fontSize: '0.9rem', color: '#444' }}>
                  {train.has_pantry && <span>🍽️ Pantry Included</span>}
                  {train.has_wifi && <span>📶 WiFi</span>}
                  {train.meals_included && <span>🥗 Meals</span>}
                  {train.is_superfast && <span>⚡ Superfast Charge</span>}
                  <span>📅 Runs on: {train.run_days ? Object.keys(train.run_days).filter(k => train.run_days[k]).map(k => k.charAt(0).toUpperCase() + k.slice(1)).join(', ') : 'Daily'}</span>
                  <span>🛤️ Total Distance: {train.distance_km || '—'} km</span>
                </div>
              </div>

              <div className="tb-selected-class">
                <div className="tb-sc-label">SELECTED CLASS</div>
                <div className="tb-sc-box">
                  <span className="tb-sc-code">{selectedClass.code}</span>
                  <span className="tb-sc-name">{selectedClass.name}</span>
                  <span className={`tb-sc-avl ${currentQuotaData.status.toLowerCase()}`}>
                    {currentQuotaData.display}
                  </span>
                </div>
              </div>

              <div className="tb-quota-section">
                <div className="tb-section-title">SELECT QUOTA</div>
                <p className="tb-hint">Quota determines which pool of seats your ticket comes from. Availability changes per quota.</p>
                <div className="tb-quota-grid flex flex-col gap-3">
                  {[
                    { key: 'GN', label: 'GENERAL', sub: 'Default quota for all passengers', icon: '👤' },
                    { key: 'LD', label: 'LADIES', sub: 'Only for female passengers & escorts', icon: '👩' },
                    { key: 'SS', label: 'SENIOR CITIZEN', sub: 'Age 60+: 40% (M) / 50% (F) discount', icon: '👴' },
                    { key: 'TQ', label: 'TATKAL', sub: `Extra ₹${fare.tatkalCharge || 300}. Opens 1 day before.`, icon: '⚡', extra: `+₹${fare.tatkalCharge || 300}` },
                  ].map(q => (
                    <div key={q.key} className={`tb-quota-option ${quota === q.key ? 'selected' : ''}`} onClick={() => setQuota(q.key)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div className="tb-qo-top">
                          <span className="tb-qo-icon">{q.icon}</span>
                          <span className="tb-qo-label">{q.label}</span>
                          {q.extra && <span className="tb-qo-extra">{q.extra}</span>}
                        </div>
                        <div className="tb-qo-sub">{q.sub}</div>
                        {q.key === 'TQ' && (
                          <div className="tb-tatkal-note">⚠️ Tatkal tickets: No refund on cancellation</div>
                        )}
                      </div>
                      <div className={`tb-sc-avl ${quotas[q.key].status.toLowerCase()}`} style={{ fontSize: '0.9rem', padding: '6px 12px', textAlign: 'center' }}>
                        {quotas[q.key].display}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button className="tb-next-btn" disabled={isSelectedQuotaFull} onClick={() => handleNextStep(2)} style={{ opacity: isSelectedQuotaFull ? 0.6 : 1, cursor: isSelectedQuotaFull ? 'not-allowed' : 'pointer' }}>
                {isSelectedQuotaFull ? 'Currently Selected Quota is FULL' : 'Continue to Passenger Details →'}
              </button>
            </div>
          )}

          {/* ═══ STEP 2 — PASSENGER DETAILS ════════════════════════════════════════ */}
          {step === 2 && (
            <div className="tb-card">
              <div className="tb-card-title">👥 Passenger Details</div>
              <p className="tb-hint">Max 6 passengers per booking (IRCTC rule). Names must match government ID.</p>

              {travelers.map((t, i) => {
                const age = parseInt(t.age) || 0;
                const isSenior = age >= 60;
                return (
                  <div key={i} className="tb-passenger-block">
                    <div className="tb-pass-head">
                      <span className="tb-pass-num">Passenger {i + 1} <span className="text-gray-500 text-sm font-normal">({t.type})</span></span>
                      {isSenior && <span className="tb-senior-tag">👴 Senior Citizen — Concession Applied</span>}
                    </div>
                    <div className="tb-pass-grid">
                      <select className="tb-select tb-title-sel" value={t.title} onChange={e => handleTravelerChange(i, 'title', e.target.value)}>
                        {quota === 'LD' 
                          ? ['Mrs', 'Ms', 'Dr'].map(v => <option key={v}>{v}</option>)
                          : ['Mr', 'Mrs', 'Ms', 'Dr', 'Master'].map(v => <option key={v}>{v}</option>)
                        }
                      </select>
                      <input className="tb-input" placeholder="First Name *" value={t.first_name} onChange={e => handleTravelerChange(i, 'first_name', e.target.value)} />
                      <input className="tb-input" placeholder="Last Name *" value={t.last_name} onChange={e => handleTravelerChange(i, 'last_name', e.target.value)} />
                      <input className="tb-input tb-age" placeholder="Age *" type="number" min={1} max={120} value={t.age} onChange={e => handleTravelerChange(i, 'age', e.target.value)} />
                      <select className="tb-select" value={t.gender} onChange={e => handleTravelerChange(i, 'gender', e.target.value)}>
                        {quota === 'LD' ? (
                          <option>Female</option>
                        ) : (
                          <><option>Male</option><option>Female</option><option>Other</option></>
                        )}
                      </select>
                      {t.isInfant ? (
                        <div className="tb-input" style={{ background: '#f5f5f5', color: '#666', pointerEvents: 'none' }}>No Berth</div>
                      ) : (
                        <select className="tb-select" value={t.berth_pref} onChange={e => handleTravelerChange(i, 'berth_pref', e.target.value)}>
                          <option>No Preference</option>
                          <option>Lower</option><option>Middle</option><option>Upper</option>
                          <option>Side Lower</option><option>Side Upper</option>
                        </select>
                      )}
                    </div>
                    <div className="tb-pass-id-row">
                      <select className="tb-select" value={t.id_type} onChange={e => handleTravelerChange(i, 'id_type', e.target.value)}>
                        <option>Aadhaar</option><option>PAN</option><option>Passport</option><option>Voter ID</option><option>Driving Licence</option>
                      </select>
                      <input className="tb-input" placeholder={`${t.id_type} Number`} value={t.id_number} onChange={e => handleTravelerChange(i, 'id_number', e.target.value)} />
                    </div>
                  </div>
                );
              })}

              {/* Contact Info */}
              <div className="tb-card-title" style={{ marginTop: 24 }}>📱 Contact Details</div>
              <p className="tb-hint">E-ticket and booking SMS will be sent to these details.</p>
              <div className="tb-contact-row">
                <input className="tb-input" placeholder="Email Address *" type="email" value={contact.email} onChange={e => setContact(c => ({ ...c, email: e.target.value }))} />
                <input className="tb-input" placeholder="Mobile Number *" type="tel" maxLength={10} value={contact.phone} onChange={e => setContact(c => ({ ...c, phone: e.target.value }))} />
              </div>

              <div className="tb-btn-row">
                <button className="tb-back-btn" onClick={handlePrevStep}>← Back</button>
                <button className="tb-next-btn" onClick={() => {
                  const bad = travelers.some(t => !t.first_name || !t.last_name || !t.age);
                  if (bad) { toast.error('Please fill in all passenger details'); return; }
                  if (!contact.email || !contact.phone) { toast.error('Please enter contact details'); return; }
                  if (contact.phone.length < 10) { toast.error('Please enter a valid 10-digit mobile number'); return; }
                  handleNextStep(3);
                }}>Continue to Fare Details →</button>
              </div>
            </div>
          )}

          {/* ═══ STEP 3 — FARE DETAILS ══════════════════════════════════════════════ */}
          {step === 3 && (
            <div className="tb-card">
              <div className="tb-card-title">💰 Fare Details & Add-ons</div>

              {/* Per passenger fare */}
              <div className="tb-fare-breakdown">
                <div className="tb-fb-header">
                  <span>Passenger</span><span>Base</span><span>Resv</span>{allFares[0]?.sf > 0 && <span>SF</span>}<span>GST</span>{addInsurance && <span>Ins</span>}<span>Total</span>
                </div>
                {travelers.map((t, i) => {
                  const f = allFares[i];
                  return (
                    <div key={i} className="tb-fb-row">
                      <span>{t.first_name || `Pax ${i + 1}`}{f.isSenior && <span className="tb-sr-badge"> SR</span>}</span>
                      <span>₹{f.base}</span>
                      <span>₹{f.resv}</span>
                      {f.sf > 0 && <span>₹{f.sf}</span>}
                      <span>₹{f.gst}</span>
                      {addInsurance && <span>₹35</span>}
                      <span className="tb-fb-total">₹{f.total.toLocaleString('en-IN')}</span>
                    </div>
                  );
                })}
                <div className="tb-fb-conv"><span>Convenience Fee</span><span>₹{convenience}</span></div>
                <div className="tb-fb-grand"><span>Grand Total</span><span>₹{grandTotal.toLocaleString('en-IN')}</span></div>
              </div>

              {/* Insurance */}
              <div className="tb-addon-card" onClick={() => setAddInsurance(a => !a)}>
                <div className={`tb-addon-check ${addInsurance ? 'checked' : ''}`}>{addInsurance ? '✓' : ''}</div>
                <div className="tb-addon-content">
                  <div className="tb-addon-title">🛡️ Travel Insurance — ₹35/passenger</div>
                  <div className="tb-addon-sub">Covers trip cancellation, medical emergency up to ₹2 lakh, baggage loss | Powered by Digit Insurance</div>
                </div>
                <div className="tb-addon-price">₹{35 * travelers.length}</div>
              </div>

              {/* Notes */}
              {isTatkal && (
                <div className="tb-alert orange">⚡ <strong>Tatkal Booking:</strong> Tatkal surcharge of ₹{fare.tatkalCharge || 300}/passenger included. Tatkal tickets cannot be cancelled for refund.</div>
              )}
              {travelers.some(t => parseInt(t.age) >= 60) && (
                <div className="tb-alert green">👴 <strong>Senior Citizen Concession Applied:</strong> 40% discount (Male) / 50% discount (Female) on base fare as per IRCTC rules.</div>
              )}

              <div className="tb-btn-row">
                <button className="tb-back-btn" onClick={handlePrevStep}>← Back</button>
                <button className="tb-next-btn" onClick={() => handleNextStep(4)}>Proceed to Payment →</button>
              </div>
            </div>
          )}

          {/* ═══ STEP 4 — PAYMENT ═══════════════════════════════════════════════════ */}
          {step === 4 && (
            <div className="tb-card">
              <div className="tb-card-title">💳 Payment</div>
              <div className="tb-secure-badge">🔒 Secured by 256-bit SSL Encryption</div>

              {/* Method selector */}
              <div className="tb-pay-methods">
                {[
                  { key: 'UPI', icon: '📱', label: 'UPI' },
                  { key: 'Credit Card', icon: '💳', label: 'Credit Card' },
                  { key: 'Debit Card', icon: '🏦', label: 'Debit Card' },
                  { key: 'Net Banking', icon: '🖥️', label: 'Net Banking' },
                  { key: 'Wallet', icon: '👛', label: 'Wallet' },
                ].map(m => (
                  <div key={m.key} className={`tb-pay-method ${paymentMethod === m.key ? 'selected' : ''}`} onClick={() => setPaymentMethod(m.key)}>
                    <span>{m.icon}</span><span>{m.label}</span>
                  </div>
                ))}
              </div>

              {/* UPI */}
              {paymentMethod === 'UPI' && (
                <div className="tb-pay-form">
                  <input className="tb-input" placeholder="Enter UPI ID (e.g. name@upi)" value={upiId} onChange={e => setUpiId(e.target.value)} />
                  <div className="tb-upi-apps">
                    {['GPay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay'].map(app => (
                      <button key={app} className="tb-upi-app" onClick={() => setUpiId(`user@${app.toLowerCase()}`)}>{app}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Card */}
              {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
                <div className="tb-pay-form">
                  <input className="tb-input" placeholder="Card Number (16 digits)" maxLength={16} value={card.num} onChange={e => setCard(c => ({ ...c, num: e.target.value.replace(/\D/g, '') }))} />
                  <input className="tb-input" placeholder="Cardholder Name" value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} />
                  <div className="tb-card-row">
                    <input className="tb-input" placeholder="MM/YY" maxLength={5} value={card.expiry} onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))} />
                    <input className="tb-input" placeholder="CVV" maxLength={3} type="password" value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, '') }))} />
                  </div>
                </div>
              )}

              {/* Net Banking / Wallet */}
              {(paymentMethod === 'Net Banking' || paymentMethod === 'Wallet') && (
                <div className="tb-pay-form">
                  <select className="tb-select tb-full">
                    {paymentMethod === 'Net Banking' ? ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'Bank of Baroda'].map(b => <option key={b}>{b} Net Banking</option>) : ['Paytm Wallet', 'Amazon Pay Balance', 'PhonePe Wallet', 'Mobikwik'].map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
              )}

              <div className="tb-btn-row">
                <button className="tb-back-btn" disabled={loading} onClick={handlePrevStep}>← Back</button>
                <button className="tb-pay-btn" disabled={loading} onClick={submitBooking}>
                  {loading ? 'Processing...' : `Pay ₹${grandTotal.toLocaleString('en-IN')} & Book`}
                </button>
              </div>
              <p className="tb-terms">By proceeding, you agree to the <a href="#">Cancellation & Refund Policy</a> and <a href="#">IRCTC Terms</a></p>
            </div>
          )}
        </div>

        {/* ── RIGHT: SUMMARY SIDEBAR ── */}
        <div className="tb-sidebar">
          <div className="tb-summary-card">
            <div className="tb-summary-title">Booking Summary</div>
            <div className="tb-summary-train">
              <div className="tb-st-num">{train.train_number}</div>
              <div className="tb-st-name">{train.train_name}</div>
            </div>
            <div className="tb-summary-journey">
              <div>{train.from_station} → {train.to_station}</div>
              <div className="tb-st-date">{journeyDate ? new Date(journeyDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</div>
            </div>
            <div className="tb-summary-class">
              <span className="tb-sc-tag">{selectedClass.code}</span>
              <span>{selectedClass.name}</span>
              <span className="tb-sq-tag">{quota}</span>
            </div>
            <div className="tb-summary-details" style={{ fontSize: '0.85rem', color: '#666', marginTop: '10px' }}>
              <div>⏳ Duration: {train.duration}</div>
              <div>🛤️ Distance: {train.distance_km || '—'} km</div>
              <div>🚉 PF: Dep {train.from_platform || '-'} / Arr {train.to_platform || '-'}</div>
            </div>
            <div className="tb-summary-pass" style={{ marginTop: '10px' }}>{travelers.length} Passenger{travelers.length !== 1 ? 's' : ''}</div>
            <div className="tb-summary-divider" />
            <div className="tb-summary-total">
              <span>Total</span>
              <span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
            {addInsurance && <div className="tb-summary-ins">✅ Insurance included</div>}
            {isTatkal && <div className="tb-summary-tatkal">⚡ Tatkal booking</div>}
          </div>

          {/* IRCTC rules box */}
          <div className="tb-rules-card">
            <div className="tb-rules-title">⚠️ IRCTC Booking Rules</div>
            <ul className="tb-rules-list">
              <li>Max 6 passengers per PNR</li>
              <li>Carry valid photo ID during travel</li>
              <li>Chart prepared 4 hrs before departure</li>
              <li>Tatkal tickets: No refund on cancel</li>
              <li>Booking closes 2 hrs before departure</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
