const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const User = require('../models/User');
const Destination = require('../models/Destination');
const Flight = require('../models/Flight');
const Hotel = require('../models/Hotel');
const Package = require('../models/Package');
const Train = require('../models/Train');
const Bus = require('../models/Bus');
const Review = require('../models/Review');
const Booking = require('../models/Booking');

const { users, destinations } = require('./seedDestinations');
const flights = require('./seedFlights');
const hotels = require('./seedHotels');
const packages = require('./seedPackages');
const trains = require('./seedTrains');
const buses = require('./seedBuses');

const reviews = [
  { user_name:'Priya Mehta', target_type:'destination', ratings:{overall:5,cleanliness:5,location:5,value_for_money:4,service:5}, title:'Goa is absolutely magical!', comment:'We visited Goa during Christmas and it was the best vacation of our lives. The beaches are stunning, the food is amazing, and the nightlife is unbeatable. Highly recommend visiting during December-January for the perfect weather.', travel_type:'Couple', travel_month:'December', helpful_count:45, verified_booking:true, _destSlug:'goa' },
  { user_name:'Amit Kumar', target_type:'destination', ratings:{overall:5,location:5,value_for_money:5,service:4}, title:'Kashmir - truly paradise on earth', comment:'No words can describe the beauty of Kashmir. Dal Lake shikara ride at sunset was the highlight. The locals are extremely warm and welcoming. Must carry warm clothes even in summer.', travel_type:'Family', travel_month:'May', helpful_count:67, verified_booking:true, _destSlug:'kashmir' },
  { user_name:'Sneha Reddy', target_type:'destination', ratings:{overall:4,cleanliness:4,location:5,value_for_money:4,service:4}, title:'Kerala backwaters are dreamy', comment:'The houseboat stay in Alleppey was a once-in-a-lifetime experience. Waking up to the sound of water lapping against the boat, surrounded by palm trees and greenery. The food served on the houseboat was incredible. Must try the fish curry!', travel_type:'Couple', travel_month:'January', helpful_count:38, verified_booking:true, _destSlug:'kerala' },
  { user_name:'Vikram Singh', target_type:'destination', ratings:{overall:5,location:5,value_for_money:3,service:5}, title:'Ladakh bike trip of a lifetime', comment:'Did the Manali to Leh bike trip with friends. Khardung La pass was breathtaking (literally!). Pangong Lake is even more beautiful in person than in 3 Idiots. Carry altitude sickness medicine and acclimatize properly on day 1 in Leh.', travel_type:'Friends', travel_month:'July', helpful_count:89, verified_booking:true, _destSlug:'ladakh' },
  { user_name:'Ananya Sharma', target_type:'destination', ratings:{overall:4,cleanliness:3,location:5,value_for_money:5,service:3}, title:'Varanasi is a spiritual experience', comment:'The evening Ganga Aarti at Dashashwamedh Ghat is something everyone should witness at least once. The narrow lanes, ancient temples, and delicious street food (try the famous kachori!) make Varanasi unique. Morning boat ride is a must.', travel_type:'Solo', travel_month:'November', helpful_count:52, verified_booking:true, _destSlug:'varanasi' },
  { user_name:'Rahul Jain', target_type:'destination', ratings:{overall:4,location:5,value_for_money:4,service:4}, title:'Rajasthan ki shaan', comment:'Spent 8 days covering Jaipur, Jodhpur, Jaisalmer, and Udaipur. Each city has its unique charm. The desert safari in Jaisalmer under the stars was unforgettable. Udaipur sunset at Lake Pichola was the most romantic thing ever.', travel_type:'Couple', travel_month:'February', helpful_count:41, verified_booking:true, _destSlug:'rajasthan' },
  { user_name:'Meera Nair', target_type:'destination', ratings:{overall:5,cleanliness:5,location:5,value_for_money:4,service:4}, title:'Andaman Island paradise', comment:'Crystal clear water, white sand beaches, and amazing scuba diving experience at Havelock Island. Radhanagar Beach truly deserves to be called Asia\'s best beach. The coral reefs at North Bay are mesmerizing. Must visit for any beach lover!', travel_type:'Friends', travel_month:'March', helpful_count:35, verified_booking:true, _destSlug:'andaman' },
  { user_name:'Karthik Iyer', target_type:'hotel', ratings:{overall:5,cleanliness:5,location:5,value_for_money:4,service:5,food:5}, title:'Best houseboat experience in Kashmir', comment:'Stayed at the Dal Lake Houseboat for 2 nights. The carved wooden interiors are gorgeous. They served us authentic Kashmiri Wazwan dinner that was out of this world. The shikara rides included in the stay were a bonus. Staff was incredibly hospitable.', travel_type:'Couple', travel_month:'June', helpful_count:56, verified_booking:true, _hotelSlug:'dal-lake-houseboat' },
  { user_name:'Deepika Gupta', target_type:'hotel', ratings:{overall:5,cleanliness:5,location:5,value_for_money:3,service:5,food:5}, title:'Taj Palace - worth every rupee', comment:'Splurged on a stay at Taj Mahal Palace Mumbai for our anniversary. The heritage wing is magnificent. Breakfast buffet at Shamiana was the best hotel breakfast I\'ve ever had. The view of Gateway of India from our room was priceless. True 5-star experience.', travel_type:'Couple', travel_month:'October', helpful_count:72, verified_booking:true, _hotelSlug:'taj-palace-mumbai' },
  { user_name:'Arjun Patel', target_type:'hotel', ratings:{overall:4,cleanliness:4,location:5,value_for_money:5,service:4,food:3}, title:'Pearl Palace Jaipur - best budget hotel', comment:'This is hands down the best budget hotel in Jaipur. The rooftop restaurant has amazing views of the city. Rooms are clean and well-maintained. The owner personally ensures every guest is comfortable. Walking distance to Hawa Mahal. Incredible value for money!', travel_type:'Solo', travel_month:'January', helpful_count:89, verified_booking:true, _hotelSlug:'pearl-palace-jaipur' },
  { user_name:'Riya Kapoor', target_type:'hotel', ratings:{overall:4,cleanliness:4,location:4,value_for_money:5,service:5}, title:'Zostel Varanasi - perfect for backpackers', comment:'Great location near the ghats. Clean dorms with proper lockers. The rooftop cafe is the perfect spot to watch the Ganga Aarti. Met amazing travelers from around the world. Staff organized a free walking tour of the old city which was fantastic.', travel_type:'Solo', travel_month:'December', helpful_count:44, verified_booking:true, _hotelSlug:'zostel-varanasi' },
  { user_name:'Nikhil Banerjee', target_type:'package', ratings:{overall:5,value_for_money:5,service:5}, title:'Kashmir tour exceeded all expectations', comment:'Booked the Kashmir Paradise Tour 6N/7D package. Everything was perfectly organized — from airport pickup to houseboat to Gulmarg hotel. The Gondola ride in Gulmarg was the highlight. Our guide was knowledgeable and friendly. Worth every rupee spent!', travel_type:'Family', travel_month:'April', helpful_count:63, verified_booking:true, _pkgSlug:'kashmir-paradise-tour' },
  { user_name:'Swati Verma', target_type:'package', ratings:{overall:4,value_for_money:4,service:5}, title:'Goa package was fun-filled!', comment:'The 3N/4D Goa Beach Getaway was a blast. Hotel was decent and close to the beach. The boat cruise was a nice touch. Only suggestion: include water sports in the package. The transfers were on time and the guide was helpful throughout the trip.', travel_type:'Friends', travel_month:'January', helpful_count:28, verified_booking:true, _pkgSlug:'goa-beach-getaway' },
  { user_name:'Rohan Deshmukh', target_type:'package', ratings:{overall:5,value_for_money:4,service:5}, title:'Dubai tour was world-class', comment:'The Dubai Dazzle Tour was impeccably planned. Desert safari BBQ dinner under the stars was magical. Burj Khalifa views are unreal. The hotel was fantastic and centrally located. Dhow cruise dinner was romantic. Definitely recommend for couples and families alike!', travel_type:'Couple', travel_month:'November', helpful_count:51, verified_booking:true, _pkgSlug:'dubai-dazzle-tour' },
  { user_name:'Lakshmi Iyer', target_type:'package', ratings:{overall:5,value_for_money:5,service:4}, title:'Kerala honeymoon was perfect', comment:'The Kerala Backwaters Honeymoon 5N/6D package was the perfect start to our married life. Munnar tea gardens were breathtaking, the houseboat night in Alleppey was romantic beyond words, and Kovalam beach sunsets were magical. The Kathakali show was a cultural highlight.', travel_type:'Couple', travel_month:'February', helpful_count:76, verified_booking:true, _pkgSlug:'kerala-backwaters-honeymoon' },
  { user_name:'Manish Tiwari', target_type:'destination', ratings:{overall:4,location:5,value_for_money:5,service:4}, title:'Meghalaya is India\'s hidden gem', comment:'The living root bridges of Meghalaya are engineering marvels of nature. Dawki river is so clear you can see the bottom. Mawlynnong, Asia\'s cleanest village, lives up to its reputation. The people are warm and the food is unique. Must visit before it becomes too touristy!', travel_type:'Friends', travel_month:'October', helpful_count:58, verified_booking:true, _destSlug:'meghalaya' },
  { user_name:'Pooja Shah', target_type:'hotel', ratings:{overall:5,cleanliness:5,location:5,value_for_money:4,service:5,food:5}, title:'Oberoi Ladakh - luxury in the mountains', comment:'Staying at The Oberoi Ladakh was like being in a different world. The luxury tented accommodation is unique — heated, comfortable, with stunning mountain views. The staff arranged a private stargazing experience. The restaurant served both continental and local cuisine brilliantly.', travel_type:'Couple', travel_month:'August', helpful_count:42, verified_booking:true, _hotelSlug:'oberoi-ladakh' },
  { user_name:'Aditya Menon', target_type:'destination', ratings:{overall:4,location:5,value_for_money:4,service:3}, title:'Manali in summer is beautiful', comment:'Visited Manali in May and the weather was perfect — 15-20°C days, cool evenings. Solang Valley has great adventure activities. Old Manali has amazing cafes. Rohtang Pass was closed due to snow but we got Atal Tunnel experience instead. Mall Road has decent shopping too.', travel_type:'Friends', travel_month:'May', helpful_count:33, verified_booking:true, _destSlug:'manali' },
  { user_name:'Sanjay Gupta', target_type:'destination', ratings:{overall:5,cleanliness:5,location:5,value_for_money:5,service:5}, title:'Amritsar touched my soul', comment:'The Golden Temple at night is one of the most beautiful sights I have ever seen. The langar (community kitchen) feeding 50,000+ people daily is humbling. Wagah Border ceremony gave me goosebumps. And the food! Amritsari kulcha, lassi, and butter chicken here are the BEST in India.', travel_type:'Family', travel_month:'March', helpful_count:94, verified_booking:true, _destSlug:'amritsar' },
  { user_name:'Nisha Agarwal', target_type:'package', ratings:{overall:5,value_for_money:5,service:5}, title:'Rajasthan heritage tour was royal', comment:'7 nights covering Jaipur-Jodhpur-Jaisalmer-Udaipur was the perfect itinerary. Each city offered something unique. The desert camp in Jaisalmer with folk music dinner was magical. Rides up to Amber Fort on elephants, the blue lanes of Jodhpur, and the lake views of Udaipur — unforgettable!', travel_type:'Family', travel_month:'December', helpful_count:47, verified_booking:true, _pkgSlug:'rajasthan-royal-heritage' }
];

async function seedDatabase() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}), Destination.deleteMany({}), Flight.deleteMany({}),
      Hotel.deleteMany({}), Package.deleteMany({}), Train.deleteMany({}),
      Bus.deleteMany({}), Booking.deleteMany({}), Review.deleteMany({})
    ]);

    console.log('👤 Seeding users...');
    const createdUsers = [];
    for (const u of (users || [])) {
      const user = new User(u);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`  ✅ ${createdUsers.length} users created`);

    console.log('🏝️  Seeding destinations...');
    const createdDestinations = await Destination.insertMany(destinations);
    console.log(`  ✅ ${createdDestinations.length} destinations created`);

    console.log('✈️  Seeding flights...');
    const createdFlights = await Flight.insertMany(flights);
    console.log(`  ✅ ${createdFlights.length} flights created`);

    console.log('🏨 Seeding hotels...');
    const createdHotels = await Hotel.insertMany(hotels);
    console.log(`  ✅ ${createdHotels.length} hotels created`);

    console.log('📦 Seeding packages...');
    const pkgsWithDest = packages.map(p => {
      const dest = createdDestinations.find(d => d.name.toLowerCase() === p.destination.toLowerCase());
      return { ...p, destination_id: dest ? dest._id : null };
    });
    const createdPackages = await Package.insertMany(pkgsWithDest);
    console.log(`  ✅ ${createdPackages.length} packages created`);

    console.log('🚆 Seeding trains...');
    const createdTrains = await Train.insertMany(trains);
    console.log(`  ✅ ${createdTrains.length} trains created`);

    console.log('🚌 Seeding buses...');
    const createdBuses = await Bus.insertMany(buses);
    console.log(`  ✅ ${createdBuses.length} buses created`);

    console.log('⭐ Seeding reviews...');
    const reviewDocs = reviews.map(r => {
      const review = { ...r };
      review.user_id = createdUsers[1]._id;
      if (r._destSlug) {
        const dest = createdDestinations.find(d => d.slug === r._destSlug);
        if (dest) review.target_id = dest._id;
        delete review._destSlug;
      }
      if (r._hotelSlug) {
        const hotel = createdHotels.find(h => h.slug === r._hotelSlug);
        if (hotel) review.target_id = hotel._id;
        delete review._hotelSlug;
      }
      if (r._pkgSlug) {
        const pkg = createdPackages.find(p => p.slug === r._pkgSlug);
        if (pkg) review.target_id = pkg._id;
        delete review._pkgSlug;
      }
      return review;
    });
    const createdReviews = await Review.insertMany(reviewDocs);
    console.log(`  ✅ ${createdReviews.length} reviews created`);

    console.log('\n🎉 Database seeded successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`  Users:         ${createdUsers.length}`);
    console.log(`  Destinations:  ${createdDestinations.length}`);
    console.log(`  Flights:       ${createdFlights.length}`);
    console.log(`  Hotels:        ${createdHotels.length}`);
    console.log(`  Packages:      ${createdPackages.length}`);
    console.log(`  Trains:        ${createdTrains.length}`);
    console.log(`  Buses:         ${createdBuses.length}`);
    console.log(`  Reviews:       ${createdReviews.length}`);


    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seedDatabase();
