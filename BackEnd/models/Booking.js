const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  booking_id: { type: String, unique: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booking_type: { type: String, enum: ['flight', 'hotel', 'package', 'train', 'bus'], required: true },
  item_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  item_snapshot: { type: Object },
  travelers: [{
    title: { type: String, enum: ['Mr', 'Mrs', 'Ms', 'Dr', 'Master'] },
    first_name: String,
    last_name: String,
    age: Number,
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    id_type: String,
    id_number: String
  }],
  contact: {
    email: String,
    phone: String
  },
  travel_date: { type: Date },
  check_in: { type: Date },
  check_out: { type: Date },
  nights: { type: Number },
  room_type: { type: String },
  class_type: { type: String },
  pricing: {
    base_fare: Number,
    taxes: Number,
    gst: Number,
    convenience_fee: Number,
    discount: Number,
    total: Number,
    currency: { type: String, default: 'INR' }
  },
  payment: {
    method: { type: String, enum: ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet', 'EMI'] },
    transaction_id: String,
    payment_time: Date,
    status: { type: String, enum: ['paid', 'pending', 'failed', 'refunded'], default: 'paid' },
    upi_id: String,
    bank_name: String
  },
  pnr: { type: String },
  status: { type: String, enum: ['confirmed', 'cancelled', 'completed', 'pending'], default: 'confirmed' },
  cancellation: {
    cancelled_at: Date,
    reason: String,
    refund_amount: Number,
    refund_status: String
  },
  email_sent: { type: Boolean, default: false },
  special_requests: { type: String },
  booked_at: { type: Date, default: Date.now }
});

bookingSchema.index({ user_id: 1 });
bookingSchema.index({ booking_id: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
