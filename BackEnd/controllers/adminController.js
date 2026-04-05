const User = require('../models/User');
const Booking = require('../models/Booking');
const BusBooking = require('../models/BusBooking');
const Coupon = require('../models/Coupon');
const SupportTicket = require('../models/SupportTicket');
const ActivityLog = require('../models/ActivityLog');
const AdminUser = require('../models/AdminUser');

// Helper: log an admin action to the activity log
const logActivity = async (req, action, target = '', details = '') => {
  try {
    if (req.admin) {
      await ActivityLog.create({
        admin_id: req.admin._id,
        admin_name: req.admin.name,
        admin_role: req.admin.role,
        action, target, details,
        ip: req.ip
      });
    }
  } catch (_) {}
};

// Overview stats
exports.getOverviewStats = async (req, res, next) => {
  try {
    const [totalUsers, totalBookings, cancelledBookings] = await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'cancelled' })
    ]);

    const revenueAgg = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$pricing.total' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    const busCount = await BusBooking.countDocuments({ status: 'COMPLETED' });
    const trainCount = await Booking.countDocuments({ booking_type: 'train' });
    const flightCount = await Booking.countDocuments({ booking_type: 'flight' });
    const hotelCount = await Booking.countDocuments({ booking_type: 'hotel' });
    const packageCount = await Booking.countDocuments({ booking_type: 'package' });

    // Pending refunds
    const pendingRefundsAgg = await Booking.aggregate([
      { $match: { status: 'cancelled', 'cancellation.refund_status': 'processing' } },
      { $group: { _id: null, total: { $sum: '$cancellation.refund_amount' }, count: { $sum: 1 } } }
    ]);
    const pendingRefunds = pendingRefundsAgg[0] || { total: 0, count: 0 };

    res.json({
      totalRevenue,
      totalBookings: totalBookings + busCount,
      totalUsers,
      cancelledBookings,
      busBookings: busCount,
      trainBookings: trainCount,
      flightBookings: flightCount,
      hotelBookings: hotelCount,
      packageBookings: packageCount,
      pendingRefundsAmount: pendingRefunds.total,
      pendingRefundsCount: pendingRefunds.count
    });
  } catch (err) { next(err); }
};

// Revenue trend for the last N days
exports.getRevenueTrend = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const trend = await Booking.aggregate([
      { $match: { booked_at: { $gte: since }, status: { $in: ['confirmed', 'completed'] } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$booked_at' } },
          revenue: { $sum: '$pricing.total' },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Fill gaps with 0
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const found = trend.find(t => t._id === key);
      result.push({ date: key, revenue: found?.revenue || 0, bookings: found?.bookings || 0 });
    }
    res.json(result);
  } catch (err) { next(err); }
};

// Booking count and revenue split by type
exports.getBookingSplit = async (req, res, next) => {
  try {
    const split = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: '$booking_type', count: { $sum: 1 }, revenue: { $sum: '$pricing.total' } } }
    ]);
    const busRevenue = await BusBooking.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$pricing.total_paid' } } }
    ]);
    if (busRevenue[0]) {
      const busIdx = split.findIndex(s => s._id === 'bus');
      if (busIdx >= 0) {
        split[busIdx].count += busRevenue[0].count;
        split[busIdx].revenue += busRevenue[0].revenue;
      } else {
        split.push({ _id: 'bus', count: busRevenue[0].count, revenue: busRevenue[0].revenue });
      }
    }
    res.json(split);
  } catch (err) { next(err); }
};

// All bookings with filters and pagination
exports.getBookings = async (req, res, next) => {
  try {
    const { type, status, search, page = 1, limit = 20, from, to } = req.query;
    const filter = {};
    if (type && type !== 'all') filter.booking_type = type;
    if (status && status !== 'all') filter.status = status;
    if (from || to) {
      filter.booked_at = {};
      if (from) filter.booked_at.$gte = new Date(from);
      if (to) { const toDate = new Date(to); toDate.setHours(23,59,59); filter.booked_at.$lte = toDate; }
    }
    if (search) {
      filter.$or = [
        { booking_id: { $regex: search, $options: 'i' } },
        { 'contact.email': { $regex: search, $options: 'i' } }
      ];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(filter).populate('user_id', 'name email phone').sort({ booked_at: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      Booking.countDocuments(filter)
    ]);
    res.json({ bookings, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, {
      status: 'cancelled',
      $set: { 'cancellation.cancelled_at': new Date(), 'cancellation.reason': req.body.reason || 'Admin cancelled', 'cancellation.refund_status': 'processing', 'cancellation.refund_amount': 0 }
    }, { new: true });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    await logActivity(req, 'Cancel Booking', booking.booking_id, req.body.reason || 'Admin cancelled');
    res.json({ message: 'Booking cancelled', booking });
  } catch (err) { next(err); }
};

exports.confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: 'confirmed' }, { new: true });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    await logActivity(req, 'Confirm Booking', booking.booking_id);
    res.json({ message: 'Booking confirmed', booking });
  } catch (err) { next(err); }
};

exports.refundBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, {
      status: 'refunded',
      $set: { 'cancellation.refund_status': 'completed', 'cancellation.refunded_at': new Date() }
    }, { new: true });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    await logActivity(req, 'Process Refund', booking.booking_id, `Refunded ₹${booking.cancellation?.refund_amount || 0}`);
    res.json({ message: 'Refund processed', booking });
  } catch (err) { next(err); }
};

// Customers / users
exports.getUsers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort({ created_at: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      User.countDocuments(filter)
    ]);
    // Attach booking count
    const userIds = users.map(u => u._id);
    const bookingCounts = await Booking.aggregate([
      { $match: { user_id: { $in: userIds } } },
      { $group: { _id: '$user_id', count: { $sum: 1 }, spent: { $sum: '$pricing.total' } } }
    ]);
    const countMap = {};
    bookingCounts.forEach(b => { countMap[b._id.toString()] = { count: b.count, spent: b.spent }; });
    const enriched = users.map(u => ({
      ...u, booking_count: countMap[u._id.toString()]?.count || 0, total_spent: countMap[u._id.toString()]?.spent || 0
    }));
    res.json({ users: enriched, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    const bookings = await Booking.find({ user_id: user._id }).sort({ booked_at: -1 }).lean();
    const spendByType = {};
    bookings.forEach(b => {
      if (!spendByType[b.booking_type]) spendByType[b.booking_type] = { count: 0, spent: 0 };
      spendByType[b.booking_type].count++;
      spendByType[b.booking_type].spent += b.pricing?.total || 0;
    });
    res.json({ user, bookings, spendByType });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.user && req.user._id?.toString() === req.params.id) {
      return res.status(403).json({ error: 'Cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await logActivity(req, 'Delete User', user.email, 'User permanently deleted');
    res.json({ message: 'User deleted.' });
  } catch (err) { next(err); }
};

exports.blockUser = async (req, res, next) => {
  try {
    // We'll use a blocked field or just check active status
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    // Toggle block via role field or an extra field - we'll add it dynamically for now
    const isBlocked = user.role === 'blocked';
    user.role = isBlocked ? 'user' : 'blocked';
    await user.save();
    await logActivity(req, isBlocked ? 'Unblock User' : 'Block User', user.email);
    res.json({ message: isBlocked ? 'User unblocked' : 'User blocked', user: user.toJSON() });
  } catch (err) { next(err); }
};

exports.promoteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: 'admin' }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User promoted to admin.', user });
  } catch (err) { next(err); }
};

// Finance: revenue breakdown and pending refunds
exports.getFinanceStats = async (req, res, next) => {
  try {
    const byType = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: '$booking_type', bookings: { $sum: 1 }, revenue: { $sum: '$pricing.total' } } }
    ]);
    const busRevenue = await BusBooking.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: null, bookings: { $sum: 1 }, revenue: { $sum: '$pricing.total_paid' } } }
    ]);
    if (busRevenue[0]) {
      const idx = byType.findIndex(t => t._id === 'bus');
      if (idx >= 0) { byType[idx].bookings += busRevenue[0].bookings; byType[idx].revenue += busRevenue[0].revenue; }
      else byType.push({ _id: 'bus', bookings: busRevenue[0].bookings, revenue: busRevenue[0].revenue });
    }
    const commissionRates = { flight: 0.06, hotel: 0.12, bus: 0.10, train: 0.08, package: 0.10 };
    const breakdown = byType.map(t => ({
      type: t._id,
      bookings: t.bookings,
      revenue: Math.round(t.revenue),
      commission: Math.round(t.revenue * (commissionRates[t._id] || 0.08)),
      net: Math.round(t.revenue * (1 - (commissionRates[t._id] || 0.08)))
    }));

    const pendingRefunds = await Booking.find({ status: 'cancelled', 'cancellation.refund_status': 'processing' })
      .populate('user_id', 'name email').lean();

    res.json({ breakdown, pendingRefunds });
  } catch (err) { next(err); }
};

exports.getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [txns, total] = await Promise.all([
      Booking.find({}).populate('user_id', 'name email').sort({ booked_at: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      Booking.countDocuments()
    ]);
    res.json({ transactions: txns, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

// Coupons
exports.getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ created_at: -1 });
    res.json(coupons);
  } catch (err) { next(err); }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const { code, discount_type, value, max_discount, active, type, single_use } = req.body;
    if (!code || !discount_type || !value) return res.status(400).json({ error: 'Missing required fields.' });
    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) return res.status(400).json({ error: 'Coupon code already exists.' });
    const coupon = new Coupon({ code: code.toUpperCase(), discount_type, value: Number(value), max_discount: Number(max_discount) || null, active: active !== false, type: type || 'any', single_use: !!single_use });
    await coupon.save();
    await logActivity(req, 'Create Coupon', coupon.code, `${discount_type} - ${value}`);
    res.status(201).json({ message: 'Coupon created.', coupon });
  } catch (err) { next(err); }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return res.status(404).json({ error: 'Coupon not found.' });
    await logActivity(req, 'Update Coupon', coupon.code);
    res.json({ message: 'Coupon updated.', coupon });
  } catch (err) { next(err); }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found.' });
    await logActivity(req, 'Delete Coupon', coupon.code);
    res.json({ message: 'Coupon deleted.' });
  } catch (err) { next(err); }
};

// Support tickets
exports.getSupportTickets = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (priority && priority !== 'all') filter.priority = priority;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [tickets, total] = await Promise.all([
      SupportTicket.find(filter).sort({ created_at: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      SupportTicket.countDocuments(filter)
    ]);
    res.json({ tickets, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.createSupportTicket = async (req, res, next) => {
  try {
    const ticket = new SupportTicket(req.body);
    await ticket.save();
    res.status(201).json({ message: 'Ticket created.', ticket });
  } catch (err) { next(err); }
};

exports.replyToTicket = async (req, res, next) => {
  try {
    const { message, is_internal } = req.body;
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { $push: { replies: { author: req.admin.name, author_role: req.admin.role, message, is_internal: !!is_internal } }, $set: { updated_at: new Date(), status: 'in_progress' } },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
    await logActivity(req, 'Reply to Ticket', ticket.ticket_id, message.substring(0, 60));
    res.json({ message: 'Reply added.', ticket });
  } catch (err) { next(err); }
};

exports.updateTicketStatus = async (req, res, next) => {
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, priority: req.body.priority || undefined, assigned_to: req.body.assigned_to || undefined, updated_at: new Date() },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
    await logActivity(req, 'Update Ticket', ticket.ticket_id, `Status: ${req.body.status}`);
    res.json({ message: 'Ticket updated.', ticket });
  } catch (err) { next(err); }
};

// Activity logs
exports.getActivityLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 30, admin_id } = req.query;
    const filter = admin_id ? { admin_id } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [logs, total] = await Promise.all([
      ActivityLog.find(filter).sort({ created_at: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      ActivityLog.countDocuments(filter)
    ]);
    res.json({ logs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

// Legacy stats endpoint (kept for backward compatibility)
exports.getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const activeBookings = await Booking.countDocuments({ status: { $in: ['confirmed', 'completed'] } });
    const revenueAgg = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$pricing.total' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;
    res.json({ totalUsers, totalBookings, activeBookings, totalRevenue });
  } catch (err) { next(err); }
};

// Admin user management
exports.getAdminUsers = async (req, res, next) => {
  try {
    const admins = await AdminUser.find().select('-password').sort({ created_at: -1 });
    res.json(admins);
  } catch (err) { next(err); }
};
