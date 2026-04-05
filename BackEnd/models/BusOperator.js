const mongoose = require('mongoose');

const busOperatorSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  tier: { type: String, enum: ['Premium', 'Popular', 'Standard'], required: true },
  averageRating: { type: Number, default: 4.0 },
  totalReviews: { type: Number, default: 0 },
  cancellationPolicy: {
    type: String, 
    enum: ['Standard', 'Premium', 'Govt'], 
    default: 'Standard'
  },
  amenities: [{ type: String }], // e.g. 'Live Tracking', 'Water Bottle'
  logoUrl: { type: String },
  isPrime: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('BusOperator', busOperatorSchema);
