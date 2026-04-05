const mongoose = require('mongoose');

const seatInventorySchema = new mongoose.Schema({
  bus_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
  journey_date: { type: String, required: true }, // Format YYYY-MM-DD
  
  // Individual seats mapping
  seats: {
    type: Map,
    of: new mongoose.Schema({
      type: { type: String, enum: ['lower', 'upper', 'seater'], required: true },
      deck: { type: String, enum: ['lower', 'upper'], required: true },
      status: { type: String, enum: ['available', 'booked', 'blocked'], default: 'available' },
      gender: { type: String, enum: ['any', 'ladies', 'gents'], default: 'any' },
      price: { type: Number, required: true },
      seat_no: { type: String, required: true }
    }, { _id: false })
  },
  
  total_seats: { type: Number, required: true },
  available_seats: { type: Number, required: true }
}, { timestamps: true });

// Compound index for querying specific bus availability on a date
seatInventorySchema.index({ bus_id: 1, journey_date: 1 }, { unique: true });

module.exports = mongoose.model('SeatInventory', seatInventorySchema);
