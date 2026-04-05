const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  destination: { type: String, required: true },
  destination_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  is_international: { type: Boolean, default: false },
  duration: {
    nights: { type: Number, required: true },
    days: { type: Number, required: true }
  },
  pricing: {
    per_person: { type: Number },
    per_couple: { type: Number },
    group_4: { type: Number },
    child_5_12: { type: Number },
    child_under_5: { type: Number, default: 0 }
  },
  inclusions: [{ type: String }],
  exclusions: [{ type: String }],
  itinerary: [{
    day: Number,
    title: String,
    description: String,
    activities: [String],
    meals: [{ type: String, enum: ['Breakfast', 'Lunch', 'Dinner', 'Welcome Drink'] }],
    hotel: String,
    transport: String,
    photo: String
  }],
  photos: [{ type: String }],
  photo_url: { type: String },
  category: [{ type: String }],
  themes: [{ type: String, enum: ['honeymoon', 'family', 'adventure', 'pilgrimage', 'budget', 'luxury', 'group', 'solo'] }],
  departure_cities: [{ type: String }],
  available_seats: { type: Number, default: 20 },
  min_travelers: { type: Number, default: 1 },
  max_travelers: { type: Number, default: 15 },
  validity: {
    start_date: Date,
    end_date: Date
  },
  highlights: [{ type: String }],
  important_notes: [{ type: String }],
  cancellation_policy: { type: String },
  rating: { type: Number, default: 0 },
  review_count: { type: Number, default: 0 },
  is_featured: { type: Boolean, default: false },
  is_trending: { type: Boolean, default: false },
  discount_percent: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now }
});

packageSchema.index({ destination: 1 });
packageSchema.index({ slug: 1 });
packageSchema.index({ is_featured: 1 });
packageSchema.index({ title: 'text', destination: 'text' });

module.exports = mongoose.model('Package', packageSchema);
