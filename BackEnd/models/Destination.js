const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  state: { type: String, required: true },
  country: { type: String, default: 'India' },
  continent: { type: String },
  type: [{ type: String, enum: ['beach', 'hill', 'heritage', 'adventure', 'pilgrimage', 'wildlife', 'city', 'honeymoon', 'family', 'international', 'offbeat'] }],
  best_season: { type: String },
  best_months: [{ type: String }],
  description: { type: String, required: true },
  short_description: { type: String, maxlength: 200 },
  photo_url: { type: String, required: true },
  gallery: [{ type: String }],
  avg_budget_per_day: { type: Number },
  popular_spots: [{ type: String }],
  local_cuisine: [{ type: String }],
  languages_spoken: [{ type: String }],
  visa_required: { type: Boolean, default: false },
  visa_type: { type: String, enum: ['not_required', 'on_arrival', 'e_visa', 'embassy', ''] },
  visa_fee_usd: { type: Number },
  visa_processing_days: { type: Number },
  currency_local: { type: String },
  timezone: { type: String },
  airport_code: { type: String },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  weather: [{
    month: String,
    temp_min: Number,
    temp_max: Number,
    condition: String,
    rainfall: String
  }],
  rating: { type: Number, default: 0 },
  review_count: { type: Number, default: 0 },
  is_featured: { type: Boolean, default: false },
  is_trending: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

destinationSchema.index({ name: 'text', state: 'text', country: 'text' });
destinationSchema.index({ slug: 1 });
destinationSchema.index({ is_featured: 1 });
destinationSchema.index({ is_trending: 1 });

module.exports = mongoose.model('Destination', destinationSchema);
