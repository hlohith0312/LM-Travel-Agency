const TrainModel = require('../models/Train');
const TrainSchedule = require('../models/TrainSchedule');
const Station = require('../models/Station');
const Booking = require('../models/Booking');
const axios = require('axios').default;

// Fare calculation (based on IRCTC class rates)
function calcFare(distanceKm, classCode, trainType) {
  function slBase(d) {
    if (d <= 50) return 45;
    if (d <= 100) return 45 + (d - 50) * 0.53;
    if (d <= 200) return 45 + 50 * 0.53 + (d - 100) * 0.47;
    if (d <= 500) return 45 + 50 * 0.53 + 100 * 0.47 + (d - 200) * 0.42;
    return 45 + 50 * 0.53 + 100 * 0.47 + 300 * 0.42 + (d - 500) * 0.39;
  }
  const sl = slBase(distanceKm || 1000);
  const multipliers = { SL: 1, '3A': 2.5, '2A': 3.8, '1A': 6.5, CC: 1.8, EC: 3.5, '2S': 0.5 };
  if (!multipliers[classCode]) return null;
  const base = Math.round(sl * multipliers[classCode]);
  const resvCharges = { SL: 20, '3A': 40, '2A': 50, '1A': 60, CC: 30, EC: 60, '2S': 15 };
  const sfCharges = { SL: 45, '3A': 75, '2A': 100, '1A': 135, CC: 45, EC: 75, '2S': 0 };
  const premiumTypes = ['Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Garib Rath'];
  const sf = premiumTypes.includes(trainType) ? 0 : (sfCharges[classCode] || 0);
  const gst = Math.round((base + sf) * 0.05);
  const total = base + (resvCharges[classCode] || 0) + sf + gst;
  const tatkalMin = { SL: 100, '3A': 300, '2A': 400, '1A': 500, CC: 100, EC: 200 };
  const tatkalMax = { SL: 200, '3A': 400, '2A': 500, '1A': 600, CC: 200, EC: 400 };
  const tatkalCharge = Math.min(Math.max(Math.round(base * 0.30), tatkalMin[classCode] || 100), tatkalMax[classCode] || 400);
  return { base, resv: resvCharges[classCode] || 0, sf, gst, total, tatkalCharge, tatkalTotal: total + tatkalCharge };
}

// Seat availability simulation
function simulateAvailability(journeyDate, totalBerths = 288, seed = 0) {
  const today = new Date();
  const travelDate = new Date(journeyDate);
  const daysAhead = Math.floor((travelDate - today) / (1000 * 60 * 60 * 24));
  const rand = Math.abs(Math.sin(seed + daysAhead * 7.3) * 9999) % 1;
  if (daysAhead > 120) return { available: 0, wl: 0, rac: 0, status: 'N/A', display: 'N/A' };
  if (daysAhead > 60) { const a = Math.floor(totalBerths * (0.7 + rand * 0.3)); return { available: a, wl: 0, rac: 0, status: 'AVL', display: `AVL ${a}` }; }
  if (daysAhead > 30) { const a = Math.floor(totalBerths * (0.4 + rand * 0.3)); return { available: a, wl: 0, rac: 0, status: 'AVL', display: `AVL ${a}` }; }
  if (daysAhead > 15) { const a = Math.floor(totalBerths * rand * 0.3); if (a > 3) return { available: a, wl: 0, rac: 0, status: 'AVL', display: `AVL ${a}` }; const wl = Math.floor(rand * 20); return { available: 0, wl, rac: 0, status: 'WL', display: `WL# ${wl}` }; }
  if (daysAhead > 7) { if (rand > 0.6) { const a = Math.floor(rand * 15); return { available: a, wl: 0, rac: 0, status: 'AVL', display: `AVL ${a}` }; } const wl = Math.floor(rand * 40) + 5; return { available: 0, wl, rac: 0, status: 'WL', display: `WL# ${wl}` }; }
  if (daysAhead > 2) { const wl = Math.floor(rand * 60) + 10; if (wl > 50) return { available: 0, wl, rac: 0, status: 'REGRET', display: 'REGRET' }; return { available: 0, wl, rac: 0, status: 'WL', display: `WL# ${wl}` }; }
  if (rand > 0.8) { const r = Math.floor(rand * 8) + 1; return { available: 0, wl: 0, rac: r, status: 'RAC', display: `RAC ${r}` }; }
  return { available: 0, wl: 0, rac: 0, status: 'REGRET', display: 'REGRET' };
}

// Search trains between two stations on a given date
exports.searchTrains = async (req, res, next) => {
  try {
    const { from, to, date, class: classCode } = req.query;
    if (!from || !to) return res.json({ trains: [], total: 0 });
    const fromCode = from.toUpperCase();
    const toCode = to.toUpperCase();
    const journeyDate = date || new Date().toISOString().split('T')[0];

    // Strategy 1: Exact from_station → to_station match
    const directQuery = { from_station: fromCode, to_station: toCode };
    if (classCode && classCode !== 'ALL') directQuery['classes.code'] = classCode;
    let trains = await TrainModel.find(directQuery).lean();

    // Strategy 2: If no exact match, check TrainSchedule for intermediate stops
    if (trains.length === 0) {
      const schedulesWithFrom = await TrainSchedule.find({ 'stops.station_code': fromCode }).lean();
      const matchingNumbers = [];
      for (const sched of schedulesWithFrom) {
        const fromIdx = sched.stops.findIndex(s => s.station_code === fromCode);
        const toIdx = sched.stops.findIndex(s => s.station_code === toCode);
        if (fromIdx !== -1 && toIdx !== -1 && toIdx > fromIdx) {
          matchingNumbers.push(sched.train_number);
        }
      }
      if (matchingNumbers.length > 0) {
        const q = { train_number: { $in: matchingNumbers } };
        if (classCode && classCode !== 'ALL') q['classes.code'] = classCode;
        trains = await TrainModel.find(q).lean();
      }
    }

    // Strategy 3: If still none, try partial — from_station matches either end
    if (trains.length === 0) {
      const q = { $or: [{ from_station: fromCode }, { to_station: toCode }] };
      if (classCode && classCode !== 'ALL') q['classes.code'] = classCode;
      trains = await TrainModel.find(q).limit(15).lean();
    }

    const enriched = trains.map((t, idx) => {
      const classesWithFare = (t.classes || []).map((cls, ci) => {
        if (!['SL', '3A', '2A', '1A', 'CC', 'EC', '2S'].includes(cls.code)) return { ...cls, fare: null, availability: { status: 'N/A', display: 'N/A' } };
        const fare = calcFare(t.distance_km, cls.code, t.train_type);
        const avl = simulateAvailability(journeyDate, cls.total_berths || 288, idx * 13 + ci);
        return { ...cls, fare, availability: avl };
      });
      return { ...t, classes: classesWithFare };
    });
    res.json({ trains: enriched, total: enriched.length });
  } catch (err) { next(err); }
};


// Get a specific train by its number
exports.getTrainByNumber = async (req, res, next) => {
  try {
    const train = await TrainModel.findOne({ train_number: req.params.number }).lean();
    if (!train) return res.status(404).json({ error: 'Train not found' });
    res.json({ train });
  } catch (err) { next(err); }
};

// Get the full station-by-station schedule for a train
exports.getTrainSchedule = async (req, res, next) => {
  try {
    const trainNumber = req.params.number;
    const schedule = await TrainSchedule.findOne({ train_number: trainNumber }).lean();
    if (schedule) return res.json({ schedule, source: 'db' });

    // Try RapidAPI Service 1
    try {
      if (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_HOST_TRAIN) {
        const resp = await axios.get(`https://${process.env.RAPIDAPI_HOST_TRAIN}/api/trains/v1/train/info`, {
          params: { trainNumber },
          headers: { 'x-rapidapi-key': process.env.RAPIDAPI_KEY, 'x-rapidapi-host': process.env.RAPIDAPI_HOST_TRAIN },
          timeout: 6000
        });
        if (resp.data) return res.json({ schedule: resp.data, source: 'api' });
      }
    } catch (e) { console.log(`[RapidAPI] schedule failed: ${e.message?.slice(0, 60)}`); }

    const train = await TrainModel.findOne({ train_number: trainNumber }).lean();
    if (!train) return res.status(404).json({ error: 'Train not found' });
    const syntheticSchedule = {
      train_number: train.train_number, train_name: train.train_name,
      stops: [
        { station_code: train.from_station, station_name: train.from_city + ' Station', arrival_time: 'Source', departure_time: train.departure_time, day: 1, distance_from_origin: 0 },
        { station_code: train.to_station, station_name: train.to_city + ' Station', arrival_time: train.arrival_time, departure_time: 'Dest', day: 1 + (train.arrives_next_day || 0), distance_from_origin: train.distance_km || 0 }
      ]
    };
    res.json({ schedule: syntheticSchedule, source: 'synthetic' });
  } catch (err) { next(err); }
};

// Simulated live running status for a train number
exports.getRunningStatus = async (req, res, next) => {
  try {
    const { number } = req.params;
    const { date } = req.query;
    const journeyDate = (date || new Date().toISOString().slice(0, 10)).replace(/-/g, '');

    try {
      if (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_HOST_TRAIN) {
        const resp = await axios.get(`https://${process.env.RAPIDAPI_HOST_TRAIN}/api/trains/v1/train/status`, {
          params: { trainNumber: number, departure_date: journeyDate, isH5: 'true', client: 'web' },
          headers: { 'x-rapidapi-key': process.env.RAPIDAPI_KEY, 'x-rapidapi-host': process.env.RAPIDAPI_HOST_TRAIN },
          timeout: 8000
        });
        if (resp.data?.data) return res.json({ status: resp.data, source: 'api' });
      }
    } catch (e) { console.log(`[RapidAPI] live status failed: ${e.message?.slice(0, 60)}`); }

    const train = await TrainModel.findOne({ train_number: number }).lean();
    if (!train) return res.status(404).json({ error: 'Train not found' });
    const rand = Math.random();
    let delayMinutes = rand < 0.7 ? Math.floor(rand * 10) : rand < 0.9 ? Math.floor(15 + rand * 15) : Math.floor(30 + rand * 15);
    res.json({
      status: {
        train_number: train.train_number, train_name: train.train_name,
        from: train.from_station, to: train.to_station,
        delay_minutes: delayMinutes,
        status: delayMinutes < 5 ? 'On Time' : `Running ${delayMinutes} minutes late`,
        expected_departure: train.departure_time, expected_arrival: train.arrival_time,
        last_station_code: train.from_station, last_station_name: train.from_city
      },
      source: 'fallback'
    });
  } catch (err) { next(err); }
};

// PNR status lookup
exports.getPNRStatus = async (req, res, next) => {
  try {
    const { pnr } = req.params;
    try {
      if (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_HOST_PNR) {
        const resp = await axios.get(`https://${process.env.RAPIDAPI_HOST_PNR}/getPNRStatus/${pnr}`, {
          headers: { 'x-rapidapi-key': process.env.RAPIDAPI_KEY, 'x-rapidapi-host': process.env.RAPIDAPI_HOST_PNR },
          timeout: 8000
        });
        if (resp.data) return res.json({ pnr_data: resp.data, source: 'api' });
      }
    } catch (e) { console.log(`[RapidAPI] PNR failed: ${e.message?.slice(0, 60)}`); }

    const booking = await Booking.findOne({ booking_id: { $regex: pnr.slice(0, 6), $options: 'i' } }).lean();
    if (booking) return res.json({ pnr_data: booking, source: 'db' });

    res.status(404).json({ error: 'PNR not found', message: 'PNR not found or booking is older than 120 days. Please check the PNR number and try again. For assistance: Call 139' });
  } catch (err) { next(err); }
};

// Station search (autocomplete)
exports.searchStations = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      const allStations = await Station.find().lean();
      return res.json({ stations: allStations });
    }
    const stations = await Station.find({ $or: [{ code: { $regex: q, $options: 'i' } }, { name: { $regex: q, $options: 'i' } }, { city: { $regex: q, $options: 'i' } }] }).limit(15).lean();
    res.json({ stations });
  } catch (err) { next(err); }
};

// Seat availability for a specific train and date
exports.getSeatAvailability = async (req, res, next) => {
  try {
    const { number } = req.params;
    const { date } = req.query;
    const journeyDate = date || new Date().toISOString().split('T')[0];
    const train = await TrainModel.findOne({ train_number: number }).lean();
    if (!train) return res.status(404).json({ error: 'Train not found' });
    const classes = (train.classes || []).reduce((acc, cls, idx) => {
      if (!['SL', '3A', '2A', '1A', 'CC', 'EC'].includes(cls.code)) return acc;
      const seed = parseInt(number.replace(/\D/g, '')) + idx;
      acc[cls.code] = { ...cls, fare: calcFare(train.distance_km || 1000, cls.code, train.train_type), availability: simulateAvailability(journeyDate, cls.total_berths || 288, seed) };
      return acc;
    }, {});
    res.json({ train_number: number, journey_date: journeyDate, classes });
  } catch (err) { next(err); }
};

// Departures board for a given station
exports.getStationBoard = async (req, res, next) => {
  try {
    const stationCode = req.params.code.toUpperCase();
    const station = await Station.findOne({ code: stationCode }).lean();
    if (!station) return res.status(404).json({ error: 'Station not found' });
    const departures = await TrainModel.find({ from_station: stationCode }).limit(12).lean();
    const arrivals = await TrainModel.find({ to_station: stationCode }).limit(12).lean();
    const delays = ['On Time', 'On Time', 'On Time', '5 LATE', '8 LATE', '12 LATE', '15 LATE', 'On Time'];
    res.json({
      station,
      departures: departures.map((t, i) => ({ train_number: t.train_number, train_name: t.train_name, destination: t.to_city, scheduled: t.departure_time, actual: delays[i % delays.length], platform: t.from_platform || String(1 + i % 10) })),
      arrivals: arrivals.map((t, i) => ({ train_number: t.train_number, train_name: t.train_name, origin: t.from_city, scheduled: t.arrival_time, actual: delays[(i + 2) % delays.length], platform: t.to_platform || String(1 + i % 10) }))
    });
  } catch (err) { next(err); }
};
