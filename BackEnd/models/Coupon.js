const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true, 
    trim: true 
  },
  discount_type: { 
    type: String, 
    enum: ['percentage', 'fixed', 'custom'], 
    required: true 
  },
  value: { 
    type: Number, 
    required: true // Can be a percentage like 10, or a fixed amount like 500
  },
  max_discount: { 
    type: Number // e.g. Max Rs 1000 off
  },
  single_use: { 
    type: Boolean, 
    default: false 
  },
  type: {
    type: String,
    enum: ['any', 'flight', 'hotel', 'package', 'bus', 'train'],
    default: 'any'
  },
  operator: {
    type: String
  },
  payment_method: {
    type: String
  },
  expiration_date: { 
    type: Date 
  },
  active: { 
    type: Boolean, 
    default: true 
  },
  created_at: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Coupon', couponSchema);
