const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  user_name: { type: String, required: true },
  user_avatar: { type: String },
  target_type: { type: String, enum: ['hotel', 'destination', 'package'], required: true },
  target_id: { type: mongoose.Schema.Types.ObjectId },
  booking_id: { type: String },
  ratings: {
    overall: { type: Number, min: 1, max: 5, required: true },
    cleanliness: Number,
    location: Number,
    value_for_money: Number,
    service: Number,
    food: Number
  },
  title: { type: String, required: true },
  comment: { type: String, required: true, minlength: [20, 'Review must be at least 20 characters'] },
  photos: [{ type: String }],
  travel_type: { type: String, enum: ['Solo', 'Couple', 'Family', 'Friends', 'Business'] },
  travel_month: { type: String },
  helpful_count: { type: Number, default: 0 },
  reported: { type: Boolean, default: false },
  verified_booking: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

reviewSchema.index({ target_type: 1, target_id: 1 });
reviewSchema.index({ user_id: 1 });

module.exports = mongoose.model('Review', reviewSchema);
