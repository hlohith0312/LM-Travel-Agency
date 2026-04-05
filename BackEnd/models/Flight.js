const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  class_type: { type: String, enum: ['Economy', 'Business', 'First'], default: 'Economy' },
  fare_name: { type: String, default: 'Saver' }, // Saver, Flexi, Super Flexi
  price: { type: Number },
  seats_available: { type: Number },
  baggage_cabin: { type: String },
  baggage_checkin: { type: String },
  meal_included: { type: Boolean, default: false },
  cancellation_fee: { type: Number, default: 3500 },
  date_change_fee: { type: Number, default: 3000 },
  refundable: { type: Boolean, default: false },
  seat_selection_free: { type: Boolean, default: false }
}, { _id: false });

const flightSchema = new mongoose.Schema({
  from: { type: String, required: true },
  from_city: { type: String, required: true },
  from_code: { type: String, required: true },
  to: { type: String, required: true },
  to_city: { type: String, required: true },
  to_code: { type: String, required: true },
  airline: { type: String, required: true },
  airline_code: { type: String },
  airline_logo: { type: String },
  flight_no: { type: String, required: true },
  flight_number: { type: String },
  departure_time: { type: String, required: true },
  arrival_time: { type: String, required: true },
  duration: { type: String, required: true },
  duration_minutes: { type: Number },
  stops: { type: Number, default: 0 },
  stop_info: { type: String },
  classes: [classSchema],
  days_of_operation: [{ type: String }],
  is_international: { type: Boolean, default: false },
  is_featured: { type: Boolean, default: false },
  terminal: { type: String },
  terminal_departure: { type: String },
  terminal_arrival: { type: String },
  on_time_performance: { type: Number, default: 90 },
  status: { type: String, default: 'On Time' },
  created_at: { type: Date, default: Date.now }
});

flightSchema.index({ from_code: 1, to_code: 1 });
flightSchema.index({ airline: 1 });
flightSchema.index({ departure_time: 1 });

module.exports = mongoose.model('Flight', flightSchema);
