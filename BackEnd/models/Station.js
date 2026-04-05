const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  city: { type: String, required: true },
  zone: { type: String, required: true }, // NR, WR, CR, SR, SCR, ER, SER, ECR, NCR, WCR, NWR, NFR
  state: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
  facilities: {
    atm: { type: Boolean, default: false },
    wifi: { type: Boolean, default: false },
    food: { type: Boolean, default: true },
    lounge: { type: Boolean, default: false },
    retiring_room: { type: Boolean, default: false },
    cloak_room: { type: Boolean, default: false },
    prepaid_taxi: { type: Boolean, default: false },
    pf: { type: String }, // Platform count
  },
  popular: { type: Boolean, default: false }
}, { timestamps: true });

stationSchema.index({ code: 1 });
stationSchema.index({ city: 1 });
stationSchema.index({ name: 'text', city: 'text' });

module.exports = mongoose.model('Station', stationSchema);
