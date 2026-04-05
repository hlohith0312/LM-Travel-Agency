const mongoose = require('mongoose');

const classAvailability = new mongoose.Schema({
  available: { type: Number, default: 0 },
  wl: { type: Number, default: 0 },
  rac: { type: Number, default: 0 },
  status: { type: String, enum: ['AVL', 'RAC', 'WL', 'REGRET', 'N/A'], default: 'AVL' },
  display: { type: String } // "AVL 32", "WL# 45", "RAC 12", "REGRET"
}, { _id: false });

const seatAvailabilitySchema = new mongoose.Schema({
  train_number: { type: String, required: true },
  journey_date: { type: String, required: true }, // "2025-03-20"
  classes: {
    '1A': classAvailability,
    '2A': classAvailability,
    '3A': classAvailability,
    'SL': classAvailability,
    'CC': classAvailability,
    'EC': classAvailability,
    '2S': classAvailability,
  },
  last_updated: { type: Date, default: Date.now }
});

seatAvailabilitySchema.index({ train_number: 1, journey_date: 1 }, { unique: true });

module.exports = mongoose.model('SeatAvailability', seatAvailabilitySchema);
