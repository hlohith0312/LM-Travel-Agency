const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const BusCity = require('../models/BusCity');
const BusOperator = require('../models/BusOperator');
const BusRoute = require('../models/BusRoute');
const Bus = require('../models/Bus');
const SeatInventory = require('../models/SeatInventory');

const generateBuses = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB, clearing old bus collections...");

    await BusBooking.deleteMany({});
    await SeatInventory.deleteMany({});
    await Bus.deleteMany({});
    await BusRoute.deleteMany({});
    await BusOperator.deleteMany({});
    await BusCity.deleteMany({});

    console.log("Seeding Cities...");
    const citiesData = [
      {
        name: 'Bangalore', state: 'Karnataka', region: 'South',
        terminals: [
          { name: 'Majestic (KSTBC)', address: 'Kempegowda Bus Station' },
          { name: 'Shivajinagar', address: 'Shivajinagar Bus Station' },
          { name: 'Electronic City', address: 'Toll Gate' },
          { name: 'Silk Board', address: 'Madiwala' },
          { name: 'Whitefield', address: 'ITPL' }
        ]
      },
      {
        name: 'Chennai', state: 'Tamil Nadu', region: 'South',
        terminals: [
          { name: 'CMBT (Koyambedu)', address: 'Koyambedu' },
          { name: 'Madhavaram', address: 'Madhavaram Bus Terminus' },
          { name: 'Tambaram', address: 'Tambaram Sanatorium' },
          { name: 'Kelambakkam', address: 'OMR' }
        ]
      },
      {
        name: 'Mumbai', state: 'Maharashtra', region: 'West',
        terminals: [
          { name: 'Mumbai Central Bus Depot', address: 'Mumbai Central' },
          { name: 'Dadar Bus Stand', address: 'Dadar East' },
          { name: 'Borivali Bus Stand', address: 'Borivali East' },
          { name: 'Thane Bus Stand', address: 'Vandana Cinema' },
          { name: 'Vashi Bus Stand', address: 'Vashi Plaza' }
        ]
      },
      {
        name: 'Pune', state: 'Maharashtra', region: 'West',
        terminals: [
          { name: 'Shivajinagar Bus Stand', address: 'Shivajinagar' },
          { name: 'Swargate Bus Stand', address: 'Swargate' },
          { name: 'Pimpri Bus Stand', address: 'Pimpri Chinchwad' }
        ]
      },
      {
        name: 'Delhi', state: 'Delhi NCR', region: 'North',
        terminals: [
          { name: 'ISBT Kashmere Gate', address: 'Kashmere Gate' },
          { name: 'ISBT Anand Vihar', address: 'Anand Vihar' },
          { name: 'ISBT Sarai Kale Khan', address: 'Sarai Kale Khan' }
        ]
      },
      {
        name: 'Jaipur', state: 'Rajasthan', region: 'North',
        terminals: [
          { name: 'Sindhi Camp Bus Stand', address: 'Sindhi Camp' },
          { name: 'Narayan Singh Circle', address: 'Tonk Road' }
        ]
      },
      {
        name: 'Hyderabad', state: 'Telangana', region: 'South',
        terminals: [
          { name: 'MGBS', address: 'Mahatma Gandhi Bus Station' },
          { name: 'JBS', address: 'Jubilee Bus Station' },
          { name: 'LB Nagar', address: 'LB Nagar Ring Road' },
          { name: 'Uppal', address: 'Uppal Cross Road' }
        ]
      },
      {
        name: 'Goa', state: 'Goa', region: 'West',
        terminals: [
          { name: 'Panaji Bus Stand', address: 'Panaji Kadamba' },
          { name: 'Madgaon Bus Stand', address: 'Margao' },
          { name: 'Mapusa Bus Stand', address: 'Mapusa' }
        ]
      }
    ];

    const insertedCities = {};
    for (const c of citiesData) {
      const city = await BusCity.create(c);
      insertedCities[c.name] = city;
    }

    console.log("Seeding Operators...");
    const operatorsData = [
      { name: 'IntrCity SmartBus', tier: 'Premium', averageRating: 4.8, totalReviews: 12450, cancellationPolicy: 'Premium', amenities: ['Live Tracking', 'Lounge Access', 'WiFi', 'Water Bottle', 'Blanket', 'Reading Light', 'CCTV', 'Restroom on board'], isPrime: true },
      { name: 'NueGo (GreenCell)', tier: 'Premium', averageRating: 4.7, totalReviews: 8930, cancellationPolicy: 'Premium', amenities: ['Electric Bus', 'Live Tracking', 'WiFi', 'Water Bottle', 'CCTV'], isPrime: true },
      { name: 'VRL Travels', tier: 'Premium', averageRating: 4.5, totalReviews: 28470, cancellationPolicy: 'Standard', amenities: ['Live Tracking', 'Water Bottle', 'Blanket', 'Reading Light', 'CCTV'], isPrime: true },
      { name: 'SRS Travels', tier: 'Popular', averageRating: 4.3, totalReviews: 15400, cancellationPolicy: 'Standard', amenities: ['Blanket', 'Reading Light', 'CCTV'], isPrime: false },
      { name: 'Orange Tours', tier: 'Premium', averageRating: 4.6, totalReviews: 11200, cancellationPolicy: 'Standard', amenities: ['Live Tracking', 'WiFi', 'Water Bottle', 'Blanket'], isPrime: true },
      { name: 'Neeta Travels', tier: 'Popular', averageRating: 4.1, totalReviews: 9500, cancellationPolicy: 'Standard', amenities: ['Water Bottle', 'Reading Light'], isPrime: false },
      { name: 'KSRTC', tier: 'Standard', averageRating: 4.2, totalReviews: 35000, cancellationPolicy: 'Govt', amenities: ['Water Bottle'], isPrime: false },
      { name: 'MSRTC Shivneri', tier: 'Premium', averageRating: 4.4, totalReviews: 21000, cancellationPolicy: 'Govt', amenities: ['WiFi', 'Water Bottle'], isPrime: true },
      { name: 'Parveen Travels', tier: 'Premium', averageRating: 4.5, totalReviews: 13200, cancellationPolicy: 'Standard', amenities: ['Live Tracking', 'WiFi', 'Water Bottle', 'Blanket', 'Reading Light'], isPrime: true }
    ];

    const insertedOps = {};
    for (const op of operatorsData) {
      const operator = await BusOperator.create(op);
      insertedOps[op.name] = operator;
    }

    console.log("Seeding Routes...");
    const routesData = [
      { from: 'Bangalore', to: 'Chennai', dist: 346, dur: 360 },
      { from: 'Mumbai', to: 'Pune', dist: 150, dur: 210 },
      { from: 'Delhi', to: 'Jaipur', dist: 281, dur: 330 },
      { from: 'Hyderabad', to: 'Bangalore', dist: 568, dur: 580 },
      { from: 'Mumbai', to: 'Goa', dist: 590, dur: 600 }
    ];

    const insertedRoutes = [];
    for (const r of routesData) {
      const route = await BusRoute.create({
        from_city: insertedCities[r.from]._id,
        to_city: insertedCities[r.to]._id,
        distance_km: r.dist,
        estimated_duration_mins: r.dur
      });
      insertedRoutes.push({ route, from: r.from, to: r.to });
      // also reverse
      const reverseRoute = await BusRoute.create({
        from_city: insertedCities[r.to]._id,
        to_city: insertedCities[r.from]._id,
        distance_km: r.dist,
        estimated_duration_mins: r.dur
      });
      insertedRoutes.push({ route: reverseRoute, from: r.to, to: r.from });
    }

    // Generate specific bus trips 
    console.log("Seeding Buses...");
    const sampleBusesConfig = [
      { type: 'Volvo Multi-Axle A/C Sleeper (2+1)', layout: '2+1_sleeper', ac: true, seats: 30, priceFactor: 1.5, next: 1 },
      { type: 'Non-A/C Sleeper (2+1)', layout: '2+1_sleeper', ac: false, seats: 30, priceFactor: 0.9, next: 1 },
      { type: 'A/C Sleeper (2+1)', layout: '2+1_sleeper', ac: true, seats: 30, priceFactor: 1.6, next: 1 },
      { type: 'Airavat Club Class (2+2)', layout: '2+2_semi_sleeper', ac: true, seats: 40, priceFactor: 1.1, next: 0 },
      { type: 'Mercedes Multi-Axle A/C Sleeper (2+1)', layout: '2+1_sleeper', ac: true, seats: 30, priceFactor: 1.8, next: 1 },
      { type: 'A/C Seater (2+2)', layout: '2+2_seater', ac: true, seats: 40, priceFactor: 0.8, next: 0 },
      { type: 'Non-A/C Seater (2+2)', layout: '2+2_seater', ac: false, seats: 40, priceFactor: 0.5, next: 0 }
    ];

    const generateId = () => Math.random().toString(36).substr(2, 4).toUpperCase();
    const opsArray = Object.keys(insertedOps);

    const bussesToInsert = [];
    for (const r of insertedRoutes) {
      // Create 5 to 8 buses per route
      const numBuses = Math.floor(Math.random() * 4) + 5;
      for(let i=0; i<numBuses; i++) {
         const opKey = opsArray[Math.floor(Math.random() * opsArray.length)];
         const config = sampleBusesConfig[Math.floor(Math.random() * sampleBusesConfig.length)];
         const startH = Math.floor(Math.random() * 24);
         const startM = Math.random() > 0.5 ? '30' : '00';
         const depStr = `${String(startH).padStart(2,'0')}:${startM}`;
         
         const totalMins = startH*60 + parseInt(startM) + r.route.estimated_duration_mins;
         const endH = Math.floor(totalMins / 60) % 24;
         const endM = totalMins % 60;
         const arrStr = `${String(endH).padStart(2,'0')}:${String(endM).padStart(2,'0')}`;
         const nextDay = Math.floor(totalMins / (24*60));

         const baseFare = Math.floor((r.route.distance_km * 2.5) * config.priceFactor);

         bussesToInsert.push({
           operator: insertedOps[opKey]._id,
           route: r.route._id,
           bus_number: `IND ${Math.floor(Math.random() * 90) + 10} AB ${Math.floor(Math.random() * 9000 + 1000)}`,
           bus_type: config.type,
           layout_type: config.layout,
           amenities: insertedOps[opKey].amenities,
           departure_time: depStr,
           arrival_time: arrStr,
           duration_mins: r.route.estimated_duration_mins,
           arrives_next_day: nextDay,
           base_fare: baseFare,
           is_ac: config.ac,
           boarding_points: insertedCities[r.from].terminals.slice(0, 3).map((t) => ({
             terminal: t._id,
             terminal_name: t.name,
             time: depStr
           })),
           dropping_points: insertedCities[r.to].terminals.slice(0, 3).map((t) => ({
             terminal_name: t.name,
             time: arrStr
           })),
           total_seats: config.seats
         });
      }
    }

    const insertedBuses = await Bus.insertMany(bussesToInsert);
    console.log(`Inserted ${insertedBuses.length} buses.`);

    console.log("Done seeding buses. Seats will be generated dynamically per date on demand.");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Also require BusBooking locally to clear
const BusBooking = require('../models/BusBooking');

generateBuses();
