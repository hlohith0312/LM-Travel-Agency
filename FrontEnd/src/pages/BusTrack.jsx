import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import LoadingSpinner from '../components/common/LoadingSpinner';
import '../styles/BusTrack.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Fix for default Leaflet marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function BusTrack() {
  const { id } = useParams(); // Booking ID
  const navigate = useNavigate();

  const [tracker, setTracker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
     axios.get(`${API}/buses/track/${id}`)
      .then(res => {
          if (res.data?.success) setTracker(res.data.tracker);
          else setError(true);
      })
      .catch((err) => {
          console.error(err);
          setError(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="btr-loading"><LoadingSpinner fullPage /></div>;

  if (error || !tracker) {
     return (
        <div className="btr-error">
           <h2>Live Tracking Unavailable</h2>
           <p>We could not initialize the tracking sequence for This PNR/Booking. Your bus may not have started its journey yet.</p>
           <button onClick={() => navigate('/buses')}>Return to Home</button>
        </div>
     );
  }

  // Mock Route Path from Origin to Destination (Since frontend doesn't have exact coordinates for everything, dummy line for map visualization)
  const mapCenter = [12.9716, 77.5946]; // Default roughly blr
  
  // Custom Bus Icon
  const busIconHtml = `<div class="btr-bus-marker">🚌</div>`;
  const busIcon = L.divIcon({ html: busIconHtml, className: 'custom-bus-icon', iconSize: [40, 40], iconAnchor: [20, 20] });

  return (
    <div className="bus-track-page">
       <div className="btr-sidebar">
           <div className="btr-header">
               <h2>Live Tracking Details</h2>
               <div className="btr-badge">{tracker.status}</div>
           </div>

           <div className="btr-info-card">
               <div className="btr-ic-row">
                   <span className="btr-label">Operator</span>
                   <strong>{tracker.operator}</strong>
               </div>
               <div className="btr-ic-row">
                   <span className="btr-label">Bus No.</span>
                   <strong>{tracker.bus_number}</strong>
               </div>
               <div className="btr-ic-row">
                   <span className="btr-label">Current Speed</span>
                   <strong style={{color: '#4caf50'}}>{tracker.current_location.speed} km/h</strong>
               </div>
               <div className="btr-ic-row" style={{borderTop: '1px solid #eee', paddingTop: '12px', marginTop: '12px'}}>
                   <span className="btr-label" style={{color: '#d84e55', fontSize: '1rem'}}>ETA (Dropping)</span>
                   <span style={{color: '#d84e55', fontSize: '1.2rem', fontWeight: 700}}>{tracker.eta}</span>
               </div>
           </div>

           <div className="btr-timeline">
               <h3>Journey Points</h3>
               
               <div className="timeline-item passed">
                   <div className="ti-dot"></div>
                   <div className="ti-content">
                       <span>Passed Locations</span>
                       <small>{tracker.passed_points.join(' → ')}</small>
                   </div>
               </div>

               <div className="timeline-item current">
                   <div className="ti-dot pulse"></div>
                   <div className="ti-content">
                       <span>Last Seen At</span>
                       <strong>{tracker.current_location.city}</strong>
                   </div>
               </div>

               <div className="timeline-item upcoming">
                   <div className="ti-dot"></div>
                   <div className="ti-content">
                       <span>Upcoming Major Stands</span>
                       <small>{tracker.upcoming_points.join(' → ')}</small>
                   </div>
               </div>
           </div>

           <div className="btr-footer-notice">
               <p>Location updates every 2 minutes. Accuracy may vary based on GPS signal strength.</p>
           </div>
       </div>
       
       <div className="btr-map-container">
           <MapContainer center={[tracker.current_location.lat, tracker.current_location.lng]} zoom={10} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
              <Marker position={[tracker.current_location.lat, tracker.current_location.lng]} icon={busIcon}>
                 <Popup>
                     <strong>{tracker.operator}</strong><br/>
                     Speed: {tracker.current_location.speed} km/h
                 </Popup>
              </Marker>
           </MapContainer>
       </div>
    </div>
  );
}
