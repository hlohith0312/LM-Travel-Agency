const mongoose = require('mongoose');

const classInfoSchema = new mongoose.Schema({
  code: { type: String }, // SL, 3A, 2A, 1A, CC, EC, 2S, GN
  name: { type: String },
  total_coaches: { type: Number, default: 4 },
  total_berths: { type: Number, default: 288 },
}, { _id: false });

const trainSchema = new mongoose.Schema({
  train_number: { type: String, required: true, unique: true },
  train_name: { type: String, required: true },
  train_type: {
    type: String,
    enum: ['Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Garib Rath', 'Superfast', 'Express', 'Intercity', 'Jan Shatabdi', 'Tejas', 'Humsafar', 'Mail'],
    default: 'Express'
  },
  from_station: { type: String, required: true }, // station code
  from_city: { type: String },
  to_station: { type: String, required: true },
  to_city: { type: String },
  departure_time: { type: String, required: true }, // "16:25"
  arrival_time: { type: String, required: true },   // "08:15"
  duration: { type: String, required: true },       // "15h 50m"
  duration_minutes: { type: Number },
  distance_km: { type: Number },
  run_days: {
    mon: { type: Boolean, default: true },
    tue: { type: Boolean, default: true },
    wed: { type: Boolean, default: true },
    thu: { type: Boolean, default: true },
    fri: { type: Boolean, default: true },
    sat: { type: Boolean, default: true },
    sun: { type: Boolean, default: true },
  },
  arrives_next_day: { type: Number, default: 0 }, // 0, 1, or 2
  classes: [classInfoSchema],
  has_pantry: { type: Boolean, default: false },
  has_wifi: { type: Boolean, default: false },
  is_superfast: { type: Boolean, default: false },
  meals_included: { type: Boolean, default: false },
  from_platform: { type: String },
  to_platform: { type: String },
  zone: { type: String },
  active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

trainSchema.index({ train_number: 1 });
trainSchema.index({ from_station: 1, to_station: 1 });
trainSchema.index({ train_type: 1 });

module.exports = mongoose.model('Train', trainSchema);
