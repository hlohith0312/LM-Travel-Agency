const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  station_code: { type: String, required: true },
  station_name: { type: String, required: true },
  city: { type: String },
  arrival_time: { type: String, default: 'Source' },
  departure_time: { type: String, default: 'Dest' },
  halt_minutes: { type: Number, default: 2 },
  day: { type: Number, default: 1 },
  distance_from_origin: { type: Number, default: 0 },
  platform: { type: String },
}, { _id: false });

const trainScheduleSchema = new mongoose.Schema({
  train_number: { type: String, required: true, unique: true },
  train_name: { type: String },
  stops: [stopSchema],
  created_at: { type: Date, default: Date.now }
});

trainScheduleSchema.index({ train_number: 1 });

module.exports = mongoose.model('TrainSchedule', trainScheduleSchema);
