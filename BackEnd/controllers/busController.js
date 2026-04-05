const Bus = require('../models/Bus');
const BusCity = require('../models/BusCity');
const BusRoute = require('../models/BusRoute');
const BusOperator = require('../models/BusOperator');
const SeatInventory = require('../models/SeatInventory');
const BusBooking = require('../models/BusBooking');
const BusReview = require('../models/BusReview');
const mongoose = require('mongoose');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

exports.getCities = async (req, res, next) => {
  try {
    const { q } = req.query;
    let query = { isActive: true };
    if (q) {
      query = { $or: [
        { name: new RegExp(q, 'i') },
        { 'terminals.name': new RegExp(q, 'i') }
      ]};
    }
    const cities = await BusCity.find(query).limit(20);
    res.json({ success: true, cities });
  } catch (err) {
    next(err);
  }
};

exports.searchBuses = async (req, res, next) => {
  try {
    const { from, to, date } = req.query; // date in YYYY-MM-DD
    if (!from || !to || !date) {
      return res.status(400).json({ error: 'from, to, and date are required' });
    }

    // Find the cities (search exactly by name for simplicity, frontend will send exact name)
    const fromCity = await BusCity.findOne({ name: from });
    const toCity = await BusCity.findOne({ name: to });

    if (!fromCity || !toCity) {
      return res.status(404).json({ error: 'Route endpoints not found' });
    }

    // Find Route
    const route = await BusRoute.findOne({ from_city: fromCity._id, to_city: toCity._id });
    if (!route) {
      return res.json({ success: true, buses: [] });
    }

    // Find buses for this route
    const buses = await Bus.find({ route: route._id, is_active: true })
                           .populate('operator');

    // For each bus, get seat inventory or generate it seamlessly
    let results = [];
    
    // Calculate dynamic pricing multiplier based on date
    const d = new Date(date);
    const today = new Date();
    d.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    
    const diffDays = Math.floor((d - today) / (1000 * 60 * 60 * 24));
    let surgeMultiplier = 1.0;
    if (diffDays === 0) surgeMultiplier = 1.5;
    else if (diffDays <= 3) surgeMultiplier = 1.35;
    else if (diffDays <= 7) surgeMultiplier = 1.2;
    else if (diffDays <= 15) surgeMultiplier = 1.1;

    // Weekend surge
    if (d.getDay() === 0 || d.getDay() === 6 || d.getDay() === 5) {
      surgeMultiplier *= 1.15;
    }

    for (let b of buses) {
      let inv = await SeatInventory.findOne({ bus_id: b._id, journey_date: date });
      
      if (!inv) {
        // Generate pseudo-availability
        const totalSeats = b.total_seats;
        let availabilityPerc = 0.9;
        if (diffDays === 0) availabilityPerc = 0.2;
        else if (diffDays <= 3) availabilityPerc = 0.4;
        else if (diffDays <= 7) availabilityPerc = 0.6;
        else if (diffDays <= 15) availabilityPerc = 0.8;

        const avlCount = Math.floor(totalSeats * availabilityPerc);

        // create map
        const seatMap = {};
        for (let i = 1; i <= totalSeats; i++) {
          const sno = i.toString();
          let type = 'seater';
          if (b.layout_type.includes('sleeper')) {
             type = i % 2 === 0 ? 'upper' : 'lower';
          }
          let deck = i <= totalSeats / 2 ? 'lower' : 'upper';
          
          let price = b.base_fare * surgeMultiplier;
          if (type === 'lower' && b.layout_type.includes('sleeper')) price += 100;

          let status = i > avlCount ? 'booked' : 'available';
          let gender = 'any';
          
          // Seed exact guaranteed ladies seats for visibility + 20% random scatter.
          if (status === 'available') {
             if (i === 1 || i === 2 || Math.random() < 0.20) {
                 gender = 'ladies';
             }
          }

          seatMap[sno] = {
            seat_no: sno,
            type,
            deck,
            status,
            gender,
            price: Math.round(price)
          };
        }

        inv = await SeatInventory.create({
          bus_id: b._id,
          journey_date: date,
          seats: seatMap,
          total_seats: totalSeats,
          available_seats: avlCount
        });
      }

      // Format response exactly as RedBus cards need to look
      let formattedBus = b.toObject();
      formattedBus.pricing_multiplier = surgeMultiplier;
      formattedBus.cheapest_seat = Math.round(b.base_fare * surgeMultiplier);
      formattedBus.inventory = {
        total: inv.total_seats,
        available: inv.available_seats
      };
      
      results.push(formattedBus);
    }

    res.json({ success: true, buses: results, routeInfo: route });

  } catch (err) {
    next(err);
  }
};

exports.getSeatAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date } = req.query; // YYYY-MM-DD

    const inv = await SeatInventory.findOne({ bus_id: id, journey_date: date });
    if (!inv) {
      return res.status(404).json({ error: 'Seat inventory not generated or unavailable.' });
    }
    
    // Convert Mongoose Map to plain object for easier frontend consumption
    const seatObj = {};
    for (const [key, val] of inv.seats.entries()) {
      seatObj[key] = val;
    }

    res.json({ success: true, seats: seatObj, total_available: inv.available_seats });

  } catch (err) {
    next(err);
  }
};

exports.bookSeats = async (req, res, next) => {
  try {
    const { bus_id, journey_date, passengers, boarding_point, dropping_point, contact_details, pricing, payment_method, coupon_code } = req.body;
    
    const bus = await Bus.findById(bus_id).populate('operator');
    if (!bus) return res.status(404).json({ error: 'Bus not found' });

    // Verify seats
    const inv = await SeatInventory.findOne({ bus_id, journey_date });
    if (!inv) return res.status(400).json({ error: 'Invalid dates or inventory' });

    for (const p of passengers) {
      const s = inv.seats.get(p.seat_no);
      if (!s || s.status !== 'available') {
        return res.status(400).json({ error: `Seat ${p.seat_no} is no longer available` });
      }
      
      // Check ladies strictly
      if (s.gender === 'ladies' && p.gender.toLowerCase() !== 'female') {
         return res.status(400).json({ error: `Seat ${p.seat_no} is reserved for ladies` });
      }
    }

    const user = await User.findById(req.user._id);

    // Lock Promo Code Usage dynamically
    if (coupon_code) {
       const code = coupon_code.toUpperCase();
       const coupon = await Coupon.findOne({ code, active: true });
       if (coupon) {
          if (coupon.single_use && user.used_coupons.includes(code)) {
            return res.status(400).json({ error: 'Promo code already redeemed on this account.' });
          }
          if (coupon.single_use) {
            user.used_coupons.push(code);
            await user.save();
          }
       }
    }

    // Lock seats
    for (const p of passengers) {
      const sObj = inv.seats.get(p.seat_no);
      sObj.status = 'booked';
      sObj.gender = p.gender.toLowerCase() === 'female' ? 'ladies' : 'gents';
      inv.seats.set(p.seat_no, sObj);
      inv.available_seats -= 1;
    }

    await inv.save();

    // Create Booking
    const booking_id = 'LM' + new Date().getFullYear() + Math.random().toString(36).substr(2, 6).toUpperCase();
    const pnr = `TKT-${bus.operator.name.substr(0, 3).toUpperCase()}-${Math.floor(Math.random() * 900000 + 100000)}`;

    const booking = await BusBooking.create({
      booking_id,
      pnr,
      user_id: req.user._id,
      bus_id: bus._id,
      operator_name: bus.operator.name,
      bus_type: bus.bus_type,
      journey_date,
      boarding_point,
      dropping_point,
      passengers,
      contact_details,
      pricing,
      payment_method,
      payment_status: 'SUCCESS', // Mock success
      cancellation_policy: bus.operator.cancellationPolicy
    });

    res.json({ success: true, booking });

  } catch (err) {
    next(err);
  }
};

exports.getBooking = async (req, res, next) => {
  try {
    const { id } = req.params; // booking_id or PNR or _id
    const query = { $or: [{ _id: mongoose.isValidObjectId(id) ? id : null }, { booking_id: id }, { pnr: id }] };
    
    // Optionally check if ticket belongs to req.user._id (but keep it open for "Ticket Status" checker if they have exact PNR)
    const booking = await BusBooking.findOne(query).populate('bus_id user_id');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

exports.trackBus = async (req, res, next) => {
  try {
    const { id } = req.params; // Booking ID
    const booking = await BusBooking.findOne({ booking_id: id }).populate('bus_id');
    if (!booking) return res.status(404).json({ error: 'Tracker not found for this PNR' });

    // Mock Live Tracking logic relative to time
    const startCity = await BusCity.findById(booking.bus_id.boarding_points[0].terminal);
    const endCity = await BusCity.findById(booking.bus_id.dropping_points[booking.bus_id.dropping_points.length - 1].terminal);

    res.json({
      success: true,
      tracker: {
        bus_number: booking.bus_id.bus_number,
        operator: booking.operator_name,
        current_location: {
           lat: 12.5, // Mock data
           lng: 78.5,
           speed: 82,
           city: "Krishnagiri"
        },
        passed_points: ['Majestic', 'Silk Board'],
        upcoming_points: ['Ranipet', 'CMBT Koyambedu'],
        eta: booking.dropping_point.time,
        status: "ON_TIME"
      }
    });

  } catch (err) {
    next(err);
  }
};

exports.getOperatorReviews = async (req, res, next) => {
  try {
    const { id } = req.params; // Operator ID
    const reviews = await BusReview.find({ operator_id: id }).populate('user_id', 'name email').limit(20);
    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};
