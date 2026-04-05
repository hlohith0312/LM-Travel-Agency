const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  country: { type: String, default: 'India' },
  address: { type: String },
  star_rating: { type: Number, min: 1, max: 5 },
  hotel_type: { type: String, enum: ['hotel', 'resort', 'homestay', 'hostel', 'villa', 'apartment', 'heritage'] },
  room_types: [{
    name: { type: String },
    price_per_night: { type: Number },
    max_guests: { type: Number },
    bed_type: { type: String },
    area_sqft: { type: Number },
    available_rooms: { type: Number },
    amenities: [{ type: String }],
    photos: [{ type: String }],
    refundable: { type: Boolean },
    cancellation_policy: { type: String }
  }],
  base_price: { type: Number },
  amenities: [{ type: String }],
  photos: [{ type: String }],
  photo_url: { type: String },
  coordinates: { lat: Number, lng: Number },
  rating: { type: Number, default: 0 },
  review_count: { type: Number, default: 0 },
  check_in_time: { type: String, default: '14:00' },
  check_out_time: { type: String, default: '11:00' },
  policies: {
    pets_allowed: Boolean,
    smoking_allowed: Boolean,
    couples_allowed: Boolean,
    local_id_accepted: Boolean
  },
  distance_from_center: { type: String },
  nearby_attractions: [{ type: String }],
  description: { type: String },
  thumbnail: { type: String },
  distance_from_airport: { type: String },
  is_featured: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

hotelSchema.index({ city: 1 });
hotelSchema.index({ star_rating: 1 });
hotelSchema.index({ base_price: 1 });
hotelSchema.index({ name: 'text', city: 'text' });

module.exports = mongoose.model('Hotel', hotelSchema);
