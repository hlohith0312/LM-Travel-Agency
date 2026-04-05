const mongoose = require('mongoose');

const busReviewSchema = new mongoose.Schema({
  operator_id: { type: mongoose.Schema.Types.ObjectId, ref: 'BusOperator', required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  route_id: { type: mongoose.Schema.Types.ObjectId, ref: 'BusRoute' },
  
  rating: { type: Number, required: true, min: 1, max: 5 },
  sub_ratings: {
    cleanliness: { type: Number, min: 1, max: 5 },
    punctuality: { type: Number, min: 1, max: 5 },
    staff: { type: Number, min: 1, max: 5 },
    comfort: { type: Number, min: 1, max: 5 },
    driving: { type: Number, min: 1, max: 5 }
  },
  
  review_text: { type: String },
  travel_date: { type: String },
  
  likes: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('BusReview', busReviewSchema);
