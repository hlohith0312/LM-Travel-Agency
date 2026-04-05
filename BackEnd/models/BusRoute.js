const mongoose = require('mongoose');

const busRouteSchema = new mongoose.Schema({
  from_city: { type: mongoose.Schema.Types.ObjectId, ref: 'BusCity', required: true },
  to_city: { type: mongoose.Schema.Types.ObjectId, ref: 'BusCity', required: true },
  distance_km: { type: Number, required: true },
  estimated_duration_mins: { type: Number, required: true }
}, { timestamps: true });

// Ensure unique route pairs
busRouteSchema.index({ from_city: 1, to_city: 1 }, { unique: true });

module.exports = mongoose.model('BusRoute', busRouteSchema);
