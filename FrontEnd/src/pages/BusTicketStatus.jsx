import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
import LoadingSpinner from '../components/common/LoadingSpinner';
import '../styles/BusTicketStatus.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function BusTicketStatus() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pnr = searchParams.get('pnr');
  const bid = searchParams.get('bid'); // Booking ID

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!pnr && !bid) {
       setError("Invalid Ticket Link");
       setLoading(false);
       return;
    }
    
    const idToSearch = pnr || bid;
    
    axios.get(`${API}/buses/booking/${idToSearch}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('lmt_token')}` }
    })
    .then(res => {
         if (res.data?.success) setBooking(res.data.booking);
         else setError("Ticket not found");
    })
    .catch(err => {
         console.error(err);
         setError("Ticket not found or unauthorized.");
    })
    .finally(() => setLoading(false));
  }, [pnr, bid]);

  const generatePDF = () => {
     if (!booking) return;
     const doc = new jsPDF();
     
     // Title
     doc.setFontSize(22);
     doc.setTextColor(216, 78, 85); // RedBus red
     doc.text("e-Ticket", 20, 20);
     
     // Operator & PNR
     doc.setFontSize(14);
     doc.setTextColor(0, 0, 0);
     doc.text(`${booking.operator_name}`, 20, 35);
     doc.setFontSize(10);
     doc.text(`PNR: ${booking.pnr}`, 150, 30);
     doc.text(`Booking ID: ${booking.booking_id}`, 150, 36);

     // Route Line
     doc.setLineWidth(0.5);
     doc.line(20, 42, 190, 42);
     
     // Journey Details
     doc.setFontSize(12);
     doc.text(`From: ${booking.boarding_point.terminal_name}`, 20, 52);
     doc.text(`To: ${booking.dropping_point.terminal_name}`, 110, 52);
     doc.text(`Journey Date: ${booking.journey_date}`, 20, 60);
     doc.text(`Boarding Time: ${booking.boarding_point.time}`, 110, 60);

     // Passengers Table Header
     doc.setFillColor(240, 240, 240);
     doc.rect(20, 70, 170, 10, 'F');
     doc.setFontSize(10);
     doc.setFont("helvetica", "bold");
     doc.text("Passenger Name", 25, 77);
     doc.text("Age", 80, 77);
     doc.text("Gender", 110, 77);
     doc.text("Seat", 150, 77);
     doc.text("Status", 170, 77);

     // Passengers List
     doc.setFont("helvetica", "normal");
     let y = 87;
     booking.passengers.forEach(p => {
         doc.text(`${p.first_name} ${p.last_name}`, 25, y);
         doc.text(`${p.age}`, 80, y);
         doc.text(`${p.gender}`, 110, y);
         doc.text(`${p.seat_no}`, 150, y);
         doc.text(`${p.status}`, 170, y);
         y += 10;
     });

     // Payment details
     y += 10;
     doc.line(20, y, 190, y);
     y += 10;
     doc.setFont("helvetica", "bold");
     doc.text("Payment Details", 20, y);
     doc.setFont("helvetica", "normal");
     y += 8;
     doc.text(`Base Fare: Rs. ${booking.pricing.base_fare}`, 20, y);
     y += 6;
     doc.text(`GST & Taxes: Rs. ${booking.pricing.gst + booking.pricing.operator_service_charge}`, 20, y);
     if (booking.pricing.insurance > 0) {
        y += 6;
        doc.text(`Insurance: Rs. ${booking.pricing.insurance}`, 20, y);
     }
     y += 8;
     doc.setFont("helvetica", "bold");
     doc.text(`Total Paid: Rs. ${booking.pricing.total_paid}`, 20, y);

     // Footer
     doc.setFont("helvetica", "normal");
     doc.setFontSize(8);
     doc.setTextColor(100, 100, 100);
     doc.text("This is an electronically generated ticket. Please present this along with valid ID proof while boarding.", 20, 280);

     doc.save(`${booking.pnr}_Ticket.pdf`);
  };

  if (loading) return <div className="bts-loading"><LoadingSpinner fullPage /></div>;

  if (error || !booking) {
      return (
         <div className="bts-error">
             <div className="bts-icon">⚠️</div>
             <h2>{error}</h2>
             <button onClick={() => navigate('/buses')}>Go back to Bus Search</button>
         </div>
      );
  }

  return (
    <div className="bus-ticket-page">
       <div className="bts-container">
           <div className="bts-success-header">
               <div className="bts-checkmark">✓</div>
               <h1>Ticket Confirmed</h1>
               <p>Your ticket has been booked successfully and emailed to {booking.contact_details.email}</p>
           </div>

           <div className="bts-ticket">
               <div className="bts-ticket-top">
                   <div className="bts-operator">{booking.operator_name} <span className="bts-bus-type">{booking.bus_type}</span></div>
                   <div className="bts-pnr">PNR: <strong>{booking.pnr}</strong></div>
               </div>

               <div className="bts-journey">
                   <div className="bts-j-col">
                      <span className="bts-j-label">FROM</span>
                      <strong className="bts-j-loc">{booking.boarding_point.terminal_name.split(',')[0]}</strong>
                      <span className="bts-j-time">{booking.boarding_point.time}</span>
                      <span className="bts-j-date">{booking.journey_date}</span>
                   </div>
                   <div className="bts-j-mid">
                      <div className="bts-j-line"></div>
                      <span className="bts-j-dur">{booking.passengers.length} Seat(s)</span>
                   </div>
                   <div className="bts-j-col curr-right">
                      <span className="bts-j-label">TO</span>
                      <strong className="bts-j-loc">{booking.dropping_point.terminal_name.split(',')[0]}</strong>
                      <span className="bts-j-time">{booking.dropping_point.time}</span>
                      <span className="bts-j-date">{booking.journey_date}</span>
                   </div>
               </div>

               <div className="bts-passengers-section">
                   <h3>Passenger Details</h3>
                   <div className="bts-p-list">
                       {booking.passengers.map((p, i) => (
                          <div key={i} className="bts-p-item">
                              <span className="bts-p-name">{p.first_name} {p.last_name} ({p.gender}, {p.age})</span>
                              <span className="bts-p-seat">Seat: <strong>{p.seat_no}</strong> {p.status === 'CONFIRMED' ? <span className="bts-conf">✓</span> : ''}</span>
                          </div>
                       ))}
                   </div>
               </div>

               <div className="bts-boarding-section">
                   <h3>Boarding Point Details</h3>
                   <p><strong>{booking.boarding_point.terminal_name}</strong></p>
                   <p>Please reach the boarding point 15 mins before {booking.boarding_point.time}.</p>
               </div>
           </div>

           <div className="bts-actions">
               <button className="bts-btn-download" onClick={generatePDF}>
                   Download E-Ticket
               </button>
               <Link to={`/buses/track/${booking.booking_id}`} className="bts-btn-track">
                   Track My Bus
               </Link>
           </div>
       </div>
    </div>
  );
}
