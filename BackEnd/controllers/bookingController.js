const Booking = require('../models/Booking');
const User = require('../models/User');
const BusBooking = require('../models/BusBooking');

const Coupon = require('../models/Coupon');

exports.verifyCoupon = async (req, res, next) => {
  try {
    const { code, booking_type, operator_name, payment_method, base_fare } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!code) return res.status(400).json({ error: 'Promo code is required.' });
    const cCode = code.toUpperCase();
    const coupon = await Coupon.findOne({ code: cCode, active: true });
    
    if (!coupon) return res.status(400).json({ error: 'Invalid or expired promo code.' });
    
    // Check constraints
    if (coupon.single_use && user.used_coupons.includes(cCode)) {
      return res.status(400).json({ error: 'You have already redeemed this promo code.' });
    }
    
    if (coupon.type !== 'any' && coupon.type !== booking_type) {
      return res.status(400).json({ error: `This promo code is only valid for ${coupon.type} bookings.` });
    }
    
    if (coupon.payment_method && coupon.payment_method !== payment_method) {
      return res.status(400).json({ error: `This code requires payment via ${coupon.payment_method}.` });
    }
    
    if (coupon.operator && (!operator_name || !operator_name.toLowerCase().includes(coupon.operator.toLowerCase()))) {
      return res.status(400).json({ error: `This code is exclusively for ${coupon.operator} services.` });
    }

    // Calculate discount natively
    const amount = Number(base_fare);
    let discount = 0;
    
    if (coupon.discount_type === 'percentage') {
       discount = Math.floor((amount * coupon.value) / 100);
       if (coupon.max_discount && discount > coupon.max_discount) discount = coupon.max_discount;
    } else {
       discount = coupon.value;
       if (discount > amount) discount = amount; // Cap to base fare
    }
    
    return res.json({ success: true, code: cCode, discount, message: 'Promo code applied successfully!' });
  } catch (err) { next(err); }
};



const generateBookingId = () => {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let random = '';
  for (let i = 0; i < 6; i++) random += chars.charAt(Math.floor(Math.random() * chars.length));
  return `LMT${year}${random}`;
};

const generatePNR = () => {
  let pnr = '';
  for (let i = 0; i < 10; i++) pnr += Math.floor(Math.random() * 10);
  return pnr;
};

const generateTxnId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let txn = 'TXN';
  for (let i = 0; i < 12; i++) txn += chars.charAt(Math.floor(Math.random() * chars.length));
  return txn;
};

// ... existing createBooking remains identical below ...

exports.createBooking = async (req, res, next) => {
  try {
    const body = req.body;

    let trainAssignments = null;
    if (body.booking_type === 'train') {
      const classCode = body.class_type || body.item_snapshot?.class_code || '3A';
      const coachPrefixes = { '1A': 'HA', '2A': 'A', '3A': 'B', SL: 'S', CC: 'CC', EC: 'EC', '2S': 'D' };
      const maxCoach = { '1A': 2, '2A': 3, '3A': 7, SL: 10, CC: 12, EC: 2, '2S': 4 };
      const berthTypes = { '1A': ['Lower', 'Upper', 'Side Lower', 'Side Upper'], '2A': ['Lower', 'Upper', 'Side Lower', 'Side Upper'], '3A': ['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper'], SL: ['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper'], CC: ['Window', 'Middle', 'Aisle'], EC: ['Window', 'Aisle'] };
      const prefix = coachPrefixes[classCode] || 'S';
      const max = maxCoach[classCode] || 7;
      const coachNum = Math.floor(Math.random() * max) + 1;
      const coach = `${prefix}${coachNum}`;
      const passengers = body.travelers || [];
      let berthStart = Math.floor(Math.random() * 50) + 1;
      const types = berthTypes[classCode] || ['Lower', 'Middle', 'Upper'];
      trainAssignments = passengers.map((p, i) => ({
        name: `${p.title} ${p.first_name} ${p.last_name}`,
        coach,
        berth: berthStart + i,
        berth_type: types[(berthStart + i - 1) % types.length],
        status: 'CNF'
      }));
      if (!body.item_snapshot) body.item_snapshot = {};
      body.item_snapshot.train_assignments = trainAssignments;
      body.item_snapshot.coach = coach;
    }

    const user = await User.findById(req.user._id);

    // Secure Promo Code usage tracking
    if (body.coupon_code) {
       const code = body.coupon_code.toUpperCase();
       const coupon = await Coupon.findOne({ code, active: true });
       if (coupon) {
          if (coupon.single_use && user.used_coupons.includes(code)) {
            return res.status(400).json({ error: 'Promo code already redeemed on this account.' });
          }
          if (coupon.single_use) {
            user.used_coupons.push(code);
          }
       }
    }

    const bookingData = {
      ...body,
      user_id: req.user._id,
      booking_id: generateBookingId(),
      pnr: generatePNR(),
      payment: {
        ...body.payment,
        transaction_id: generateTxnId(),
        payment_time: new Date(),
        status: 'paid'
      },
      status: 'confirmed',
      booked_at: new Date()
    };
    const booking = new Booking(bookingData);
    await booking.save();
    
    if (user) {
      user.loyalty_points += Math.floor((booking.pricing?.total || 0) / 100);
      await user.save();
    }
    res.status(201).json({
      message: 'Booking confirmed!',
      booking,
      loyalty_points_earned: Math.floor((booking.pricing?.total || 0) / 100)
    });
  } catch (err) { next(err); }
};

const transformBusBooking = (b) => {
  return {
    _id: b._id,
    booking_id: b.booking_id,
    pnr: b.pnr,
    booking_type: 'bus',
    status: b.status === 'COMPLETED' ? 'confirmed' : 'cancelled',
    travel_date: b.journey_date,
    booked_at: b.createdAt,
    item_snapshot: {
      name: b.operator_name,
      photo: null
    },
    travelers: b.passengers.map(p => ({
      first_name: p.first_name,
      last_name: p.last_name,
      age: p.age,
      gender: p.gender,
      seat: p.seat_no
    })),
    contact: {
      email: b.contact_details.email,
      phone: b.contact_details.phone
    },
    pricing: {
      total: b.pricing.total_paid,
      base_fare: b.pricing.base_fare,
      taxes: b.pricing.gst + b.pricing.operator_service_charge,
      convenience_fee: b.pricing.convenience_fee
    },
    payment: {
      method: b.payment_method,
      status: b.payment_status.toLowerCase(),
      transaction_id: "BUS_TXN_" + b.booking_id
    }
  };
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;
    
    let allBookings = [];

    // 1. Fetch from standard Booking model
    if (!type || type !== 'bus') {
       const filter = { user_id: req.user._id };
       if (type) filter.booking_type = type;
       if (status) filter.status = status;
       const stdBookings = await Booking.find(filter).lean();
       allBookings = allBookings.concat(stdBookings);
    }

    // 2. Fetch from BusBooking model
    if (!type || type === 'bus') {
       const busFilter = { user_id: req.user._id };
       if (status === 'confirmed') busFilter.status = 'COMPLETED';
       if (status === 'cancelled') busFilter.status = 'CANCELLED';
       
       const busRaw = await BusBooking.find(busFilter).lean();
       const formattedBusBookings = busRaw.map(transformBusBooking);
       
       if (status && status !== 'confirmed' && status !== 'cancelled') {
           // Skip bus bookings if status doesn't match roughly
       } else {
           allBookings = allBookings.concat(formattedBusBookings);
       }
    }

    // Sort and paginate descending
    allBookings.sort((a, b) => new Date(b.booked_at) - new Date(a.booked_at));
    const total = allBookings.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = allBookings.slice(skip, skip + parseInt(limit));

    res.json({ bookings: paginated, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getBookingById = async (req, res, next) => {
  try {
    let booking = await Booking.findOne({ _id: req.params.id, user_id: req.user._id }).lean();
    
    if (!booking) {
      const busBooking = await BusBooking.findOne({ _id: req.params.id, user_id: req.user._id }).lean();
      if (busBooking) {
         booking = transformBusBooking(busBooking);
      }
    }

    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking });
  } catch (err) { next(err); }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    let bookingToUpdate = await Booking.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!bookingToUpdate) {
       let busBookingToUpdate = await BusBooking.findOne({ _id: req.params.id, user_id: req.user._id });
       if (!busBookingToUpdate) return res.status(404).json({ error: 'Booking not found' });
       
       if (busBookingToUpdate.status === 'CANCELLED') return res.status(400).json({ error: 'Booking already cancelled' });
       
       const refundPercent = 0.75;
       const refundAmount = Math.round((busBookingToUpdate.pricing.total_paid || 0) * refundPercent);
       busBookingToUpdate.status = 'CANCELLED';
       await busBookingToUpdate.save();

       return res.json({ message: 'Bus Booking cancelled', booking: transformBusBooking(busBookingToUpdate), refund_amount: refundAmount });
    }

    if (bookingToUpdate.status === 'cancelled') return res.status(400).json({ error: 'Booking already cancelled' });
    const refundPercent = 0.75;
    const refundAmount = Math.round((bookingToUpdate.pricing?.total || 0) * refundPercent);
    bookingToUpdate.status = 'cancelled';
    bookingToUpdate.cancellation = {
      cancelled_at: new Date(),
      reason: req.body.reason || 'User cancelled',
      refund_amount: refundAmount,
      refund_status: 'processing'
    };
    await bookingToUpdate.save();
    res.json({ message: 'Booking cancelled', booking: bookingToUpdate, refund_amount: refundAmount });
  } catch (err) { next(err); }
};

exports.getAllBookings = async (req, res, next) => {
   // Kept roughly standard, though could be expanded for admin bus bookings later if needed.
  try {
    const { type, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type) filter.booking_type = type;
    if (status) filter.status = status;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const bookings = await Booking.find(filter).populate('user_id', 'name email phone').sort({ booked_at: -1 }).skip(skip).limit(parseInt(limit));
    const total = await Booking.countDocuments(filter);
    res.json({ bookings, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ message: 'Booking status updated', booking });
  } catch (err) { next(err); }
};
