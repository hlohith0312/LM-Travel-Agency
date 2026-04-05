const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  operator: { type: mongoose.Schema.Types.ObjectId, ref: 'BusOperator', required: true },
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'BusRoute', required: true },
  bus_number: { type: String, required: true },
  bus_type: { 
    type: String, 
    required: true // e.g., 'Volvo Multi-Axle A/C Sleeper (2+1)', 'Non-A/C Seater (2+2)' 
  },
  layout_type: {
    type: String,
    enum: ['2+1_sleeper', '2+2_semi_sleeper', '2+2_seater', '2+3_seater'],
    required: true
  },
  amenities: [{ type: String }],
  departure_time: { type: String, required: true }, // Format 'HH:MM'
  arrival_time: { type: String, required: true }, // Format 'HH:MM'
  duration_mins: { type: Number, required: true },
  arrives_next_day: { type: Number, default: 0 }, // 0 for same day, 1 for next day
  base_fare: { type: Number, required: true },
  is_ac: { type: Boolean, required: true },
  
  // Specific boarding and dropping points with timings relative to departure/arrival
  boarding_points: [{
    terminal: { type: mongoose.Schema.Types.ObjectId, ref: 'BusCity' }, // Will map to specific sub-terminal visually in API
    terminal_name: String, // Denormalized for speed
    time: String // Format 'HH:MM'
  }],
  dropping_points: [{
    terminal_name: String, 
    time: String
  }],
  total_seats: { type: Number, required: true },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Bus', busSchema);
