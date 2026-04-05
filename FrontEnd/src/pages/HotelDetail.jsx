import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FaStar, FaMapMarkerAlt, FaWifi, FaCoffee, FaSwimmingPool, 
  FaParking, FaSnowflake, FaTv, FaDumbbell, FaSpa, FaCheck,
  FaImages, FaRegHeart, FaShareAlt, FaInfoCircle
} from 'react-icons/fa';
import { MdOutlineFreeBreakfast, MdFamilyRestroom, MdOutlinePets } from 'react-icons/md';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AMENITY_ICONS = {
  "Free WiFi": <FaWifi />, "Restaurant": <FaCoffee />, "Pool": <FaSwimmingPool />,
  "Parking": <FaParking />, "AC": <FaSnowflake />, "TV": <FaTv />,
  "Gym": <FaDumbbell />, "Spa": <FaSpa />, "Breakfast Included": <MdOutlineFreeBreakfast />,
  "Family Rooms": <MdFamilyRestroom />, "Pets Allowed": <MdOutlinePets />
};

export default function HotelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showGallery, setShowGallery] = useState(false);

  // Booking selections
  const [guests, setGuests] = useState(2);
  const [checkIn, setCheckIn] = useState(() => new Date().toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);

  // Derived nights
  const getDerivedNights = () => {
    const dIn = new Date(checkIn);
    const dOut = new Date(checkOut);
    const n = Math.round((dOut - dIn) / 86400000);
    return n > 0 ? n : 1;
  };
  const nights = getDerivedNights();

  useEffect(() => {
    fetchHotel();
  }, [id]);

  const fetchHotel = async () => {
    try {
      setLoading(true);
      // Backend supports getting by ID or Slugs, frontend routes this component via both path endpoints basically
      const res = await api.get(`/hotels/slug/${id}`).catch(() => api.get(`/hotels/${id}`));
      setHotel(res.data.hotel);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch hotel details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (roomIndex) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { returnTo: `/hotels/${id}` } });
      return;
    }
    const room = hotel.room_types[roomIndex];
    if (guests > room.max_guests) {
      toast.error(`This room allows maximum ${room.max_guests} guests. Please reduce the guest count or book multiple rooms.`);
      return;
    }
    navigate(`/booking/hotel/${hotel._id}`, {
      state: {
        hotel,
        room,
        guests: guests,
        nights: nights,
        itemName: `${hotel.name} - ${room.name}`,
        checkin: checkIn,
        checkout: checkOut
      }
    });
  };

  const scrollToSection = (sectionId) => {
    setActiveTab(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) return <LoadingSpinner fullPage />;
  
  if (error || !hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow text-center max-w-md w-full">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Hotel Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The hotel you're looking for doesn't exist or was removed."}</p>
          <button onClick={() => navigate('/hotels')} className="bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700">
            Back to Hotels
          </button>
        </div>
      </div>
    );
  }

  // Calculate taxes for room cards
  const calculateTotal = (base) => {
    const tax = Math.floor(base * 0.18);
    return { base, tax, total: base + tax };
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      
      {/* Title & Header Section */}
      <div className="bg-white border-b border-gray-200 pt-20 pb-4 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold px-2 py-0.5 rounded text-gray-600 bg-gray-100 border uppercase tracking-wider">
                {hotel.hotel_type || 'Hotel'}
              </span>
              <div className="flex items-center text-yellow-400 text-xs">
                {Array.from({ length: hotel.star_rating }).map((_, i) => <FaStar key={i} />)}
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-blue-900 leading-tight">
              {hotel.name}
            </h1>
            <p className="text-sm font-medium text-blue-600 flex items-center gap-1 mt-1 hover:underline cursor-pointer">
              <FaMapMarkerAlt /> {hotel.address}
            </p>
          </div>
          
          <div className="flex flex-col items-start md:items-end self-start">
            <div className="flex gap-3 mb-3">
              <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-full border border-blue-200 transition-colors">
                <FaRegHeart />
              </button>
              <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-full border border-blue-200 transition-colors">
                <FaShareAlt />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-gray-800">
                  {hotel.rating >= 4.5 ? 'Excellent' : hotel.rating >= 4.0 ? 'Very Good' : 'Good'}
                </span>
                <span className="text-xs text-gray-500">{hotel.review_count || 0} Ratings</span>
              </div>
              <div className="bg-blue-900 text-white font-bold px-3 py-1.5 rounded-lg text-lg flex items-center shadow-md">
                {hotel.rating ? hotel.rating.toFixed(1) : 'New'}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Nav Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="flex overflow-x-auto hide-scrollbar gap-8 border-t border-gray-100 pt-3">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'rooms', label: 'Rooms' },
              { id: 'location', label: 'Location' },
              { id: 'amenities', label: 'Amenities' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => scrollToSection(tab.id)}
                className={`pb-3 text-sm font-bold whitespace-nowrap transition-colors relative ${
                  activeTab === tab.id ? 'text-blue-600' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-600 rounded-t-full"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Single Hero Image Banner */}
        <div className="w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-lg relative cursor-pointer" onClick={() => setShowGallery(true)}>
          <img 
            src={`/images/hotels/${hotel.slug}/hero.jpg`}
            onError={(e) => { e.target.onerror = null; e.target.src = hotel.photo_url || 'https://via.placeholder.com/1200x600?text=Hotel' }}
            alt={hotel.name} 
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" 
          />
        </div>

        {/* Main Content Layout */}
        <div id="overview" className="flex flex-col lg:flex-row gap-8 mt-8 scroll-mt-48">
          
          {/* Left Column (Details) */}
          <div className="w-full lg:w-2/3 space-y-8">
            
            {/* About Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">About the Property</h2>
              <p className="text-gray-600 leading-relaxed font-medium">
                {hotel.description || 'Enjoy a comfortable stay with excellent amenities.'}
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-100">
                <div className="flex flex-col">
                  <span className="text-gray-400 text-xs font-bold uppercase mb-1">Check-in</span>
                  <span className="font-bold text-gray-800">{hotel.check_in_time || '14:00'} onwards</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-400 text-xs font-bold uppercase mb-1">Check-out</span>
                  <span className="font-bold text-gray-800">Until {hotel.check_out_time || '12:00'}</span>
                </div>
              </div>
            </div>

            {/* Top Amenities */}
            <div id="amenities" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 scroll-mt-48">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Property Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6">
                {hotel.amenities?.map((am, i) => (
                  <div key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                    <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      {AMENITY_ICONS[am] || <FaCheck />}
                    </span>
                    {am}
                  </div>
                ))}
              </div>
            </div>

            {/* Room Selection */}
            <div id="rooms" className="scroll-mt-48">
              <h2 className="text-2xl font-extrabold text-blue-900 mb-6">Choose your Room</h2>
              
              <div className="space-y-6">
                {hotel.room_types?.map((room, idx) => {
                  const pricing = calculateTotal(room.price_per_night);
                  
                  return (
                    <div key={idx} className="bg-white rounded-2xl shadow border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="flex flex-col md:flex-row">
                        
                        {/* Room Info */}
                        <div className="p-6 md:w-2/3 border-b md:border-b-0 md:border-r border-gray-100">
                          <h3 className="text-xl font-bold text-gray-800 mb-2">{room.name}</h3>
                          <div className="flex items-center gap-4 text-xs font-bold text-gray-500 mb-4 h-5">
                            <span className="flex items-center gap-1"><FaMapMarkerAlt /> {room.area_sqft} sq.ft</span>
                            <span className="border-l h-4"></span>
                            <span>{room.bed_type} Bed</span>
                            <span className="border-l h-4"></span>
                            <span>Max {room.max_guests} Guests</span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 mb-6">
                            {room.amenities?.slice(0, 4).map((am, i) => (
                              <div key={i} className="flex items-center gap-2 text-sm text-gray-600 font-medium tracking-tight">
                                <FaCheck className="text-green-500 text-xs shrink-0" /> {am}
                              </div>
                            ))}
                          </div>

                          {room.refundable ? (
                            <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg flex items-start gap-2 text-sm">
                              <FaInfoCircle className="mt-0.5 shrink-0" />
                              <div>
                                <strong className="block">Free Cancellation</strong>
                                <span>{room.cancellation_policy}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-start gap-2 text-sm">
                              <FaInfoCircle className="mt-0.5 shrink-0" />
                              <div>
                                <strong className="block">Non-Refundable</strong>
                                <span>{room.cancellation_policy}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Room Pricing */}
                        <div className="p-6 md:w-1/3 flex flex-col justify-center bg-gray-50/50">
                          {room.available_rooms < 5 && (
                            <p className="text-red-600 text-xs font-bold mb-2 text-right">
                              Only {room.available_rooms} rooms left!
                            </p>
                          )}
                          <div className="text-right mb-1">
                            <div className="text-3xl font-black text-gray-900">
                              ₹{pricing.base.toLocaleString('en-IN')}
                            </div>
                            <div className="text-xs font-medium text-gray-500 mt-1">
                              + ₹{pricing.tax.toLocaleString('en-IN')} taxes & fees
                            </div>
                            <div className="text-sm font-bold text-gray-700 mt-2 bg-gray-100 inline-block px-2 py-1 rounded">
                              Total: ₹{(pricing.total * nights).toLocaleString('en-IN')} for {nights} night{nights > 1 ? 's' : ''}
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => handleBookRoom(idx)}
                            disabled={room.available_rooms === 0}
                            className={`mt-6 w-full py-3 px-4 rounded-xl font-bold shadow-md transition-all ${
                              room.available_rooms === 0 
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-xl hover:-translate-y-0.5'
                            }`}
                          >
                            {room.available_rooms === 0 ? 'Sold Out' : 'Select Room'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Location & Policies */}
            <div id="location" className="grid grid-cols-1 md:grid-cols-2 gap-8 scroll-mt-48">
              {/* Location */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <FaMapMarkerAlt className="text-blue-600" /> Location Details
                </h2>
                <div className="space-y-4 relative z-10">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0"></div>
                    <div>
                      <span className="block font-bold text-gray-800 text-sm">Airport</span>
                      <span className="text-gray-600 text-sm">{hotel.distance_from_airport || 'Information unavailabe'}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0"></div>
                    <div>
                      <span className="block font-bold text-gray-800 text-sm">City Center</span>
                      <span className="text-gray-600 text-sm">{hotel.distance_from_center || 'Located centrally'}</span>
                    </div>
                  </div>
                  {hotel.nearby_attractions && hotel.nearby_attractions.length > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0"></div>
                      <div>
                        <span className="block font-bold text-gray-800 text-sm">Nearby Attractions</span>
                        <ul className="text-gray-600 text-sm mt-1 list-disc pl-4 space-y-1">
                          {hotel.nearby_attractions.map((attr, i) => (
                            <li key={i}>{attr}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Policies */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Property Policies</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-600 font-medium">Couples Allowed</span>
                    <span className={`font-bold text-sm px-2 py-0.5 rounded ${hotel.policies?.couples_allowed ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {hotel.policies?.couples_allowed ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-600 font-medium">Local ID Accepted</span>
                    <span className={`font-bold text-sm px-2 py-0.5 rounded ${hotel.policies?.local_id_accepted ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {hotel.policies?.local_id_accepted ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-600 font-medium">Pets Allowed</span>
                    <span className={`font-bold text-sm px-2 py-0.5 rounded ${hotel.policies?.pets_allowed ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {hotel.policies?.pets_allowed ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column (Sticky Pricing Card) */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white border text-center border-gray-200 rounded-2xl shadow-lg p-6 sticky top-48">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Prices start at</span>
              <div className="text-4xl font-black text-blue-900 mb-2">
                ₹{hotel.base_price?.toLocaleString('en-IN')}
              </div>
              <div className="text-sm font-medium text-gray-500 mb-6">
                + ₹{Math.floor(hotel.base_price * 0.18).toLocaleString('en-IN')} taxes & fees<br/>per night
              </div>
              
              <div className="text-left mb-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Check-in</label>
                    <input type="date" value={checkIn} onChange={e => {
                        setCheckIn(e.target.value);
                        if (e.target.value >= checkOut) {
                           setCheckOut(new Date(new Date(e.target.value).getTime() + 86400000).toISOString().split('T')[0]);
                        }
                      }} 
                      min={new Date().toISOString().split('T')[0]} 
                      className="w-full border border-gray-200 p-2 text-gray-700 outline-none hover:border-blue-300 focus:border-blue-500 rounded-lg text-sm bg-gray-50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Check-out</label>
                    <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} 
                      min={new Date(new Date(checkIn).getTime() + 86400000).toISOString().split('T')[0]} 
                      className="w-full border border-gray-200 p-2 text-gray-700 outline-none hover:border-blue-300 focus:border-blue-500 rounded-lg text-sm bg-gray-50 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Guests</label>
                  <div className="flex border border-gray-200 rounded-lg bg-gray-50 overflow-hidden">
                    <button className="px-5 border-r hover:bg-gray-200 text-gray-600 font-bold transition-colors" onClick={() => setGuests(Math.max(1, guests - 1))}>−</button>
                    <div className="flex-1 text-center py-2 text-sm font-bold text-gray-800">{guests}</div>
                    <button className="px-5 border-l hover:bg-gray-200 text-gray-600 font-bold transition-colors" onClick={() => setGuests(Math.min(6, guests + 1))}>+</button>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => scrollToSection('rooms')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl shadow transition-colors text-lg"
              >
                Select Room
              </button>
              
              <div className="mt-6 flex flex-col gap-3 pt-6 border-t border-gray-100 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><FaCheck/></div>
                  <span className="text-sm font-bold text-gray-700">Best Price Guarantee</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><FaCheck/></div>
                  <span className="text-sm font-bold text-gray-700">24/7 Customer Support</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Full Screen Photo Gallery Modal */}
      {showGallery && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col backdrop-blur-sm">
          <div className="p-4 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent absolute top-0 w-full z-10">
            <span className="text-white font-bold text-lg">{hotel.name} - Gallery</span>
            <button onClick={() => setShowGallery(false)} className="text-white font-bold hover:text-red-400 bg-white/10 hover:bg-white/20 px-4 py-2 rounded transition-colors">
              Close [X]
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 md:p-12 mt-16 space-y-6 max-w-5xl mx-auto custom-scrollbar">
            <img 
              src={`/images/hotels/${hotel.slug}/hero.jpg`}
              onError={(e) => { e.target.onerror = null; e.target.src = hotel.photo_url || 'https://via.placeholder.com/1200x600' }}
              alt={`${hotel.name} Hero`} 
              className="w-full rounded-lg shadow-2xl" 
            />
          </div>
        </div>
      )}
    </div>
  );
}
