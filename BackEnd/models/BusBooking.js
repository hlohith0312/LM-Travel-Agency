const mongoose = require('mongoose');

const busBookingSchema = new mongoose.Schema({
  booking_id: { type: String, required: true, unique: true }, // Format LM2025XXX
  pnr: { type: String, required: true }, // Format TKT-OPERATOR-XXX
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  bus_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
  operator_name: { type: String, required: true },
  bus_type: { type: String, required: true },
  journey_date: { type: String, required: true },
  
  boarding_point: {
    terminal_name: String,
    time: String
  },
  dropping_point: {
    terminal_name: String,
    time: String
  },
  
  passengers: [{
    title: { type: String },
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    id_type: { type: String },
    id_number: { type: String },
    seat_no: { type: String, required: true },
    berth_type: { type: String },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' }
  }],
  
  contact_details: {
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },
  
  pricing: {
    base_fare: { type: Number, required: true },
    operator_service_charge: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    insurance: { type: Number, default: 0 },
    convenience_fee: { type: Number, default: 0 },
    total_paid: { type: Number, required: true }
  },
  
  payment_status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'], default: 'PENDING' },
  payment_method: { type: String }, // e.g. UPI, Credit Card
  
  status: { type: String, enum: ['COMPLETED', 'CANCELLED'], default: 'COMPLETED' },
  cancellation_policy: Object
}, { timestamps: true });

module.exports = mongoose.model('BusBooking', busBookingSchema);
