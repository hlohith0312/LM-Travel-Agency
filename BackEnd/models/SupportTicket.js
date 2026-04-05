const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  author: { type: String, required: true },
  author_role: { type: String, default: 'admin' },
  message: { type: String, required: true },
  is_internal: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

const supportTicketSchema = new mongoose.Schema({
  ticket_id: { type: String, unique: true },
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customer_name: { type: String, required: true },
  customer_email: { type: String, required: true },
  customer_phone: { type: String, default: '' },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  booking_id: { type: String, default: '' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open' },
  category: { type: String, enum: ['refund', 'cancellation', 'pnr', 'seat', 'payment', 'other'], default: 'other' },
  assigned_to: { type: String, default: '' },
  replies: [replySchema],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

supportTicketSchema.pre('save', function (next) {
  if (!this.ticket_id) {
    this.ticket_id = '#' + String(Math.floor(1000 + Math.random() * 9000));
  }
  this.updated_at = Date.now();
  next();
});

module.exports = mongoose.model('SupportTicket', supportTicketSchema);
