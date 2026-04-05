import { createContext, useContext, useState, useCallback } from 'react';
import { calculateGST, CONVENIENCE_FEES } from '../utils/constants';

const BookingContext = createContext(null);

export const BookingProvider = ({ children }) => {
  const [bookingData, setBookingData] = useState(null);
  const [travelers, setTravelers] = useState([]);
  const [contact, setContact] = useState({ email: '', phone: '' });
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [pricingBreakup, setPricingBreakup] = useState(null);

  const initBooking = useCallback((type, item, options = {}) => {
    setBookingData({ type, item, options });
    setTravelers([{ title: 'Mr', first_name: '', last_name: '', age: '', gender: 'Male', id_type: 'Aadhaar', id_number: '' }]);
    if (options.classData) setSelectedClass(options.classData);
    if (options.roomData) setSelectedRoom(options.roomData);
  }, []);

  const calculatePricing = useCallback((baseFare, type, nights = 1, pricePerNight = 0) => {
    const gst = calculateGST(baseFare, type, pricePerNight);
    const taxes = Math.round(baseFare * 0.02);
    const convenienceFee = CONVENIENCE_FEES[type] || 0;
    const total = baseFare + gst + taxes + convenienceFee;
    const breakup = { base_fare: baseFare, taxes, gst, convenience_fee: convenienceFee, discount: 0, total };
    setPricingBreakup(breakup);
    return breakup;
  }, []);

  const clearBooking = useCallback(() => {
    setBookingData(null);
    setTravelers([]);
    setContact({ email: '', phone: '' });
    setSelectedClass(null);
    setSelectedRoom(null);
    setPricingBreakup(null);
  }, []);

  return (
    <BookingContext.Provider value={{
      bookingData, travelers, setTravelers,
      contact, setContact,
      selectedClass, setSelectedClass,
      selectedRoom, setSelectedRoom,
      pricingBreakup, setPricingBreakup,
      initBooking, calculatePricing, clearBooking,
    }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
};

export default BookingContext;
