const mongoose = require('mongoose');

const busCitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  state: { type: String, required: true },
  region: { type: String, enum: ['North', 'South', 'East', 'West', 'Central'], required: true },
  terminals: [{
    name: { type: String, required: true },
    address: { type: String },
    location: {
      lat: { type: Number },
      lng: { type: Number }
    }
  }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// For fuzzy search over cities and terminals
busCitySchema.index({ name: 'text', 'terminals.name': 'text' });
module.exports = mongoose.model('BusCity', busCitySchema);
