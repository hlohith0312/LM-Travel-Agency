const Flight = require('../models/Flight');

exports.searchFlights = async (req, res, next) => {
  try {
    const { from, to, airline, stops, min_price, max_price, sort = 'price', page = 1, limit = 50 } = req.query;
    
    const filter = {};

    // from can be IATA code (3-letter) or city name
    if (from) {
      const isCode = from.length <= 3;
      if (isCode) {
        filter.from_code = from.toUpperCase();
      } else {
        filter.$and = filter.$and || [];
        filter.$and.push({ $or: [
          { from_code: from.toUpperCase() },
          { from_city: { $regex: from, $options: 'i' } }
        ] });
      }
    }

    // to can be IATA code (3-letter) or city name
    if (to) {
      const isCode = to.length <= 3;
      if (isCode) {
        filter.to_code = to.toUpperCase();
      } else {
        filter.$and = filter.$and || [];
        filter.$and.push({ $or: [
          { to_code: to.toUpperCase() },
          { to_city: { $regex: to, $options: 'i' } }
        ] });
      }
    }

    if (airline) filter.airline_code = { $in: airline.split(',') };
    if (stops !== undefined && stops !== '') filter.stops = parseInt(stops);
    if (min_price || max_price) {
      filter['classes.0.price'] = {};
      if (min_price) filter['classes.0.price'].$gte = parseInt(min_price);
      if (max_price) filter['classes.0.price'].$lte = parseInt(max_price);
    }

    let sortObj = {};
    switch (sort) {
      case 'price': sortObj = { 'classes.0.price': 1 }; break;
      case 'duration': sortObj = { duration_minutes: 1 }; break;
      case 'departure': sortObj = { departure_time: 1 }; break;
      case 'arrival': sortObj = { arrival_time: 1 }; break;
      case 'rating': sortObj = { on_time_performance: -1 }; break;
      default: sortObj = { 'classes.0.price': 1 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const flights = await Flight.find(filter).sort(sortObj).skip(skip).limit(parseInt(limit));
    const total = await Flight.countDocuments(filter);

    res.json({ flights, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getFlightById = async (req, res, next) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ error: 'Flight not found' });
    res.json({ flight });
  } catch (err) { next(err); }
};

exports.createFlight = async (req, res, next) => {
  try {
    const flight = new Flight(req.body);
    await flight.save();
    res.status(201).json({ message: 'Flight created', flight });
  } catch (err) { next(err); }
};

exports.updateFlight = async (req, res, next) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!flight) return res.status(404).json({ error: 'Flight not found' });
    res.json({ message: 'Flight updated', flight });
  } catch (err) { next(err); }
};

exports.deleteFlight = async (req, res, next) => {
  try {
    const flight = await Flight.findByIdAndDelete(req.params.id);
    if (!flight) return res.status(404).json({ error: 'Flight not found' });
    res.json({ message: 'Flight deleted' });
  } catch (err) { next(err); }
};
