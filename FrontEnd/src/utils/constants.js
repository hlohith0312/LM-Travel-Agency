export const INDIAN_CITIES = [
  { label: 'Delhi (DEL)', value: 'DEL', city: 'Delhi' },
  { label: 'Mumbai (BOM)', value: 'BOM', city: 'Mumbai' },
  { label: 'Bangalore (BLR)', value: 'BLR', city: 'Bangalore' },
  { label: 'Chennai (MAA)', value: 'MAA', city: 'Chennai' },
  { label: 'Hyderabad (HYD)', value: 'HYD', city: 'Hyderabad' },
  { label: 'Kolkata (CCU)', value: 'CCU', city: 'Kolkata' },
  { label: 'Pune (PNQ)', value: 'PNQ', city: 'Pune' },
  { label: 'Ahmedabad (AMD)', value: 'AMD', city: 'Ahmedabad' },
  { label: 'Kochi (COK)', value: 'COK', city: 'Kochi' },
  { label: 'Jaipur (JAI)', value: 'JAI', city: 'Jaipur' },
  { label: 'Goa (GOI)', value: 'GOI', city: 'Goa' },
  { label: 'Chandigarh (IXC)', value: 'IXC', city: 'Chandigarh' },
  { label: 'Srinagar (SXR)', value: 'SXR', city: 'Srinagar' },
  { label: 'Leh (IXL)', value: 'IXL', city: 'Leh' },
  { label: 'Amritsar (ATQ)', value: 'ATQ', city: 'Amritsar' },
  { label: 'Varanasi (VNS)', value: 'VNS', city: 'Varanasi' },
  { label: 'Udaipur (UDR)', value: 'UDR', city: 'Udaipur' },
  { label: 'Dehradun (DED)', value: 'DED', city: 'Dehradun' },
  { label: 'Port Blair (IXZ)', value: 'IXZ', city: 'Port Blair' },
  { label: 'Guwahati (GAU)', value: 'GAU', city: 'Guwahati' },
];

export const AIRLINES = [
  { name: 'IndiGo', code: '6E', logo: '🟦' },
  { name: 'Air India', code: 'AI', logo: '🔴' },
  { name: 'SpiceJet', code: 'SG', logo: '🟠' },
  { name: 'Akasa Air', code: 'QP', logo: '🟡' },
  { name: 'Alliance Air', code: '9I', logo: '🟣' },
  { name: 'Emirates', code: 'EK', logo: '🟤' },
  { name: 'Singapore Airlines', code: 'SQ', logo: '⚪' },
  { name: 'Thai Airways', code: 'TG', logo: '🟣' },
  { name: 'Malaysia Airlines', code: 'MH', logo: '🔵' },
];

export const TRAIN_CLASSES = [
  { code: 'SL', name: 'Sleeper Class' },
  { code: '3A', name: 'Third AC (3 Tier)' },
  { code: '2A', name: 'Second AC (2 Tier)' },
  { code: '1A', name: 'First AC' },
  { code: 'CC', name: 'AC Chair Car' },
  { code: 'EC', name: 'Executive Chair Car' },
  { code: '2S', name: 'Second Sitting' },
];

export const GST_RATES = {
  flight: 0.05,
  hotel_budget: 0.12,   // under ₹2500/night
  hotel_standard: 0.18, // ₹2500–₹7499/night
  hotel_luxury: 0.18,   // ₹7500+/night
  package: 0.05,
  train: 0,
  bus: 0.05,
};

export const CONVENIENCE_FEES = {
  flight: 199,
  hotel: 149,
  package: 699,
  train: 30,
  bus: 40,
};

export const PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet', 'EMI'];

export const BANKS = [
  { name: 'State Bank of India', code: 'SBI', logo: '🏦' },
  { name: 'HDFC Bank', code: 'HDFC', logo: '🏦' },
  { name: 'ICICI Bank', code: 'ICICI', logo: '🏦' },
  { name: 'Axis Bank', code: 'AXIS', logo: '🏦' },
  { name: 'Kotak Mahindra', code: 'KOTAK', logo: '🏦' },
  { name: 'Punjab National Bank', code: 'PNB', logo: '🏦' },
  { name: 'Bank of Baroda', code: 'BOB', logo: '🏦' },
  { name: 'Yes Bank', code: 'YES', logo: '🏦' },
  { name: 'IndusInd Bank', code: 'INDUSIND', logo: '🏦' },
  { name: 'IDBI Bank', code: 'IDBI', logo: '🏦' },
];

export const WALLET_OPTIONS = [
  { name: 'Paytm', color: '#00B9F1' },
  { name: 'PhonePe', color: '#5F259F' },
  { name: 'Amazon Pay', color: '#FF9900' },
  { name: 'Mobikwik', color: '#1F8EFA' },
  { name: 'Freecharge', color: '#E30613' },
  { name: 'JioMoney', color: '#0066CC' },
];

export const UPI_APPS = [
  { name: 'GPay', color: '#4285F4' },
  { name: 'PhonePe', color: '#5F259F' },
  { name: 'Paytm', color: '#00B9F1' },
  { name: 'BHIM', color: '#FF6B35' },
  { name: 'Amazon Pay', color: '#FF9900' },
];

export const DESTINATION_TYPES = [
  { value: 'beach', label: '🏖️ Beach' },
  { value: 'hill', label: '🏔️ Hill Station' },
  { value: 'heritage', label: '🏛️ Heritage' },
  { value: 'adventure', label: '🧗 Adventure' },
  { value: 'pilgrimage', label: '🕌 Pilgrimage' },
  { value: 'wildlife', label: '🦁 Wildlife' },
  { value: 'city', label: '🏙️ City' },
  { value: 'honeymoon', label: '💑 Honeymoon' },
  { value: 'family', label: '👨‍👩‍👧 Family' },
  { value: 'international', label: '✈️ International' },
  { value: 'offbeat', label: '🗺️ Offbeat' },
];

export const TRAVEL_INTERESTS = [
  'Beach', 'Mountains', 'Heritage', 'Food', 'Adventure',
  'Shopping', 'Nightlife', 'Pilgrimage', 'Wildlife', 'Culture',
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const PACKAGE_THEMES = [
  { value: 'honeymoon', label: '💑 Honeymoon' },
  { value: 'family', label: '👨‍👩‍👧 Family' },
  { value: 'adventure', label: '🧗 Adventure' },
  { value: 'pilgrimage', label: '🕌 Pilgrimage' },
  { value: 'budget', label: '💰 Budget' },
  { value: 'luxury', label: '👑 Luxury' },
  { value: 'group', label: '👥 Group' },
  { value: 'solo', label: '🎒 Solo' },
];

export const calculateGST = (amount, type, pricePerNight = 0) => {
  if (type === 'train') return 0;
  if (type === 'hotel') {
    if (pricePerNight < 2500) return Math.round(amount * GST_RATES.hotel_budget);
    return Math.round(amount * GST_RATES.hotel_standard);
  }
  return Math.round(amount * (GST_RATES[type] || 0.05));
};
