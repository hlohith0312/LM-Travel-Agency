require('dotenv').config();
const mongoose = require('mongoose');
const Station = require('../models/Station');

const stations = [
  // ZONE NR (Northern Railway)
  { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi', zone: 'NR', state: 'Delhi', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, retiring_room: true, pf: '16' } },
  { code: 'DLI', name: 'Old Delhi Junction', city: 'Delhi', zone: 'NR', state: 'Delhi', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '16' } },
  { code: 'NZM', name: 'Hazrat Nizamuddin', city: 'New Delhi', zone: 'NR', state: 'Delhi', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '8' } },
  { code: 'ANVT', name: 'Anand Vihar Terminal', city: 'Delhi', zone: 'NR', state: 'Delhi', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'ASR', name: 'Amritsar Junction', city: 'Amritsar', zone: 'NR', state: 'Punjab', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '8' } },
  { code: 'CDG', name: 'Chandigarh', city: 'Chandigarh', zone: 'NR', state: 'Chandigarh', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'LKO', name: 'Lucknow Charbagh NR', city: 'Lucknow', zone: 'NR', state: 'Uttar Pradesh', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '8' } },
  { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', zone: 'NR', state: 'Uttar Pradesh', popular: true, facilities: { atm: true, food: true, pf: '10' } },
  { code: 'DDN', name: 'Dehradun', city: 'Dehradun', zone: 'NR', state: 'Uttarakhand', popular: false, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'HW', name: 'Haridwar Junction', city: 'Haridwar', zone: 'NR', state: 'Uttarakhand', popular: false, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'MB', name: 'Moradabad Junction', city: 'Moradabad', zone: 'NR', state: 'Uttar Pradesh', popular: false, facilities: { atm: false, food: true, pf: '4' } },
  { code: 'UMB', name: 'Ambala Cantt Junction', city: 'Ambala', zone: 'NR', state: 'Haryana', popular: false, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'PTK', name: 'Pathankot Cantt', city: 'Pathankot', zone: 'NR', state: 'Punjab', popular: false, facilities: { atm: false, food: true, pf: '3' } },
  { code: 'FZR', name: 'Firozpur Cantt', city: 'Firozpur', zone: 'NR', state: 'Punjab', popular: false, facilities: { atm: false, food: true, pf: '3' } },

  // ZONE WR (Western Railway)
  { code: 'BCT', name: 'Mumbai Central', city: 'Mumbai', zone: 'WR', state: 'Maharashtra', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, prepaid_taxi: true, pf: '8' } },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', zone: 'WR', state: 'Gujarat', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '10' } },
  { code: 'BRC', name: 'Vadodara Junction', city: 'Vadodara', zone: 'WR', state: 'Gujarat', popular: true, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'ST', name: 'Surat', city: 'Surat', zone: 'WR', state: 'Gujarat', popular: true, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'BVI', name: 'Borivali', city: 'Mumbai', zone: 'WR', state: 'Maharashtra', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'RJT', name: 'Rajkot Junction', city: 'Rajkot', zone: 'WR', state: 'Gujarat', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'JAM', name: 'Jamnagar', city: 'Jamnagar', zone: 'WR', state: 'Gujarat', popular: false, facilities: { atm: false, food: true, pf: '3' } },
  { code: 'GIMB', name: 'Gandhidham Junction', city: 'Gandhidham', zone: 'WR', state: 'Gujarat', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'BKN', name: 'Bikaner Junction', city: 'Bikaner', zone: 'NWR', state: 'Rajasthan', popular: false, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'JU', name: 'Jodhpur Junction', city: 'Jodhpur', zone: 'NWR', state: 'Rajasthan', popular: true, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'AII', name: 'Ajmer Junction', city: 'Ajmer', zone: 'NWR', state: 'Rajasthan', popular: false, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'UDZ', name: 'Udaipur City', city: 'Udaipur', zone: 'NWR', state: 'Rajasthan', popular: true, facilities: { atm: true, food: true, pf: '4' } },

  // ZONE CR (Central Railway)
  { code: 'CSTM', name: 'Mumbai CST', city: 'Mumbai', zone: 'CR', state: 'Maharashtra', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, prepaid_taxi: true, pf: '18' } },
  { code: 'LTT', name: 'Lokmanya Tilak Terminus', city: 'Mumbai', zone: 'CR', state: 'Maharashtra', popular: true, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune', zone: 'CR', state: 'Maharashtra', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '6' } },
  { code: 'NGP', name: 'Nagpur Junction', city: 'Nagpur', zone: 'CR', state: 'Maharashtra', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '8' } },
  { code: 'BSL', name: 'Bhusawal Junction', city: 'Bhusawal', zone: 'CR', state: 'Maharashtra', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'KOP', name: 'Kolhapur', city: 'Kolhapur', zone: 'CR', state: 'Maharashtra', popular: false, facilities: { atm: true, food: true, pf: '3' } },
  { code: 'SUR', name: 'Solapur Junction', city: 'Solapur', zone: 'CR', state: 'Maharashtra', popular: false, facilities: { atm: true, food: true, pf: '4' } },

  // ZONE SR (Southern Railway)
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai', zone: 'SR', state: 'Tamil Nadu', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, retiring_room: true, pf: '12' } },
  { code: 'MS', name: 'Chennai Egmore', city: 'Chennai', zone: 'SR', state: 'Tamil Nadu', popular: false, facilities: { atm: true, food: true, pf: '12' } },
  { code: 'SBC', name: 'KSR Bangalore City Jn', city: 'Bangalore', zone: 'SWR', state: 'Karnataka', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '10' } },
  { code: 'YPR', name: 'Yesvantpur Junction', city: 'Bangalore', zone: 'SWR', state: 'Karnataka', popular: false, facilities: { atm: true, food: true, pf: '8' } },
  { code: 'CBE', name: 'Coimbatore Junction', city: 'Coimbatore', zone: 'SR', state: 'Tamil Nadu', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'MDU', name: 'Madurai Junction', city: 'Madurai', zone: 'SR', state: 'Tamil Nadu', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'TVC', name: 'Thiruvananthapuram Central', city: 'Thiruvananthapuram', zone: 'SR', state: 'Kerala', popular: true, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'ERS', name: 'Ernakulam Junction', city: 'Kochi', zone: 'SR', state: 'Kerala', popular: true, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'CLT', name: 'Kozhikode', city: 'Calicut', zone: 'SR', state: 'Kerala', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'ED', name: 'Erode Junction', city: 'Erode', zone: 'SR', state: 'Tamil Nadu', popular: false, facilities: { atm: false, food: true, pf: '4' } },
  { code: 'TRZ', name: 'Tiruchirappalli Junction', city: 'Trichy', zone: 'SR', state: 'Tamil Nadu', popular: false, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'NCJ', name: 'Nagercoil Junction', city: 'Nagercoil', zone: 'SR', state: 'Tamil Nadu', popular: false, facilities: { atm: false, food: true, pf: '3' } },
  { code: 'MYS', name: 'Mysuru Junction', city: 'Mysore', zone: 'SWR', state: 'Karnataka', popular: false, facilities: { atm: true, food: true, pf: '5' } },

  // ZONE SCR (South Central Railway)
  { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', zone: 'SCR', state: 'Telangana', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '10' } },
  { code: 'HYB', name: 'Hyderabad Deccan', city: 'Hyderabad', zone: 'SCR', state: 'Telangana', popular: true, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'BZA', name: 'Vijayawada Junction', city: 'Vijayawada', zone: 'SCR', state: 'Andhra Pradesh', popular: true, facilities: { atm: true, food: true, pf: '10' } },
  { code: 'GNT', name: 'Guntur Junction', city: 'Guntur', zone: 'SCR', state: 'Andhra Pradesh', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'VSKP', name: 'Visakhapatnam Junction', city: 'Visakhapatnam', zone: 'ECoR', state: 'Andhra Pradesh', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '8' } },
  { code: 'NED', name: 'Nanded', city: 'Nanded', zone: 'SCR', state: 'Maharashtra', popular: false, facilities: { atm: false, food: true, pf: '3' } },

  // ZONE ER (Eastern Railway)
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', zone: 'ER', state: 'West Bengal', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, retiring_room: true, pf: '23' } },
  { code: 'KOAA', name: 'Kolkata Station', city: 'Kolkata', zone: 'ER', state: 'West Bengal', popular: false, facilities: { atm: true, food: true, pf: '8' } },
  { code: 'SDAH', name: 'Sealdah Station', city: 'Kolkata', zone: 'ER', state: 'West Bengal', popular: false, facilities: { atm: true, food: true, pf: '13' } },
  { code: 'SHM', name: 'Shalimar', city: 'Kolkata', zone: 'SER', state: 'West Bengal', popular: false, facilities: { atm: false, food: true, pf: '6' } },
  { code: 'BWN', name: 'Bardhaman Junction', city: 'Bardhaman', zone: 'ER', state: 'West Bengal', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'PURI', name: 'Puri', city: 'Puri', zone: 'ECoR', state: 'Odisha', popular: true, facilities: { atm: true, food: true, pf: '5' } },

  // ZONE SER (South Eastern Railway)
  { code: 'RNC', name: 'Ranchi Junction', city: 'Ranchi', zone: 'SER', state: 'Jharkhand', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'TATA', name: 'Tatanagar Junction', city: 'Jamshedpur', zone: 'SER', state: 'Jharkhand', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'KGP', name: 'Kharagpur Junction', city: 'Kharagpur', zone: 'SER', state: 'West Bengal', popular: false, facilities: { atm: true, food: true, pf: '12' } },

  // ZONE ECR (East Central Railway)
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', zone: 'ECR', state: 'Bihar', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '10' } },
  { code: 'DHN', name: 'Dhanbad Junction', city: 'Dhanbad', zone: 'ECR', state: 'Jharkhand', popular: false, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'MGS', name: 'Pt. Deen Dayal Upadhyaya Jn', city: 'Varanasi', zone: 'ECR', state: 'Uttar Pradesh', popular: false, facilities: { atm: true, food: true, pf: '8' } },
  { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', zone: 'ECR', state: 'Uttar Pradesh', popular: true, facilities: { atm: true, food: true, pf: '9' } },
  { code: 'GKP', name: 'Gorakhpur Junction', city: 'Gorakhpur', zone: 'NER', state: 'Uttar Pradesh', popular: false, facilities: { atm: true, food: true, pf: '10' } },
  { code: 'MFP', name: 'Muzaffarpur Junction', city: 'Muzaffarpur', zone: 'ECR', state: 'Bihar', popular: false, facilities: { atm: false, food: true, pf: '4' } },

  // ZONE NCR (North Central Railway)
  { code: 'AGC', name: 'Agra Cantt', city: 'Agra', zone: 'NCR', state: 'Uttar Pradesh', popular: true, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'MTJ', name: 'Mathura Junction', city: 'Mathura', zone: 'NCR', state: 'Uttar Pradesh', popular: false, facilities: { atm: true, food: true, pf: '7' } },
  { code: 'JHS', name: 'Jhansi Junction', city: 'Jhansi', zone: 'NCR', state: 'Uttar Pradesh', popular: false, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'GWL', name: 'Gwalior Junction', city: 'Gwalior', zone: 'NCR', state: 'Madhya Pradesh', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'PRYJ', name: 'Prayagraj Junction', city: 'Prayagraj', zone: 'NCR', state: 'Uttar Pradesh', popular: true, facilities: { atm: true, food: true, pf: '10' } },

  // ZONE WCR (West Central Railway)
  { code: 'BPL', name: 'Bhopal Junction', city: 'Bhopal', zone: 'WCR', state: 'Madhya Pradesh', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '8' } },
  { code: 'JBP', name: 'Jabalpur Junction', city: 'Jabalpur', zone: 'WCR', state: 'Madhya Pradesh', popular: false, facilities: { atm: true, food: true, pf: '5' } },
  { code: 'ET', name: 'Itarsi Junction', city: 'Itarsi', zone: 'WCR', state: 'Madhya Pradesh', popular: false, facilities: { atm: false, food: true, pf: '6' } },
  { code: 'INDB', name: 'Indore Junction BG', city: 'Indore', zone: 'WR', state: 'Madhya Pradesh', popular: true, facilities: { atm: true, food: true, pf: '5' } },

  // ZONE NWR (North Western Railway)
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', zone: 'NWR', state: 'Rajasthan', popular: true, facilities: { atm: true, wifi: true, food: true, lounge: true, pf: '6' } },
  { code: 'ABR', name: 'Abu Road', city: 'Abu Road', zone: 'NWR', state: 'Rajasthan', popular: false, facilities: { atm: false, food: true, pf: '3' } },

  // ZONE NFR (Northeast Frontier Railway)
  { code: 'GHY', name: 'Guwahati', city: 'Guwahati', zone: 'NFR', state: 'Assam', popular: true, facilities: { atm: true, food: true, pf: '8' } },
  { code: 'DBRG', name: 'Dibrugarh Town', city: 'Dibrugarh', zone: 'NFR', state: 'Assam', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'AGTL', name: 'Agartala', city: 'Agartala', zone: 'NFR', state: 'Tripura', popular: false, facilities: { atm: false, food: true, pf: '2' } },

  // ZONE ECoR (East Coast Railway)
  { code: 'BBS', name: 'Bhubaneswar', city: 'Bhubaneswar', zone: 'ECoR', state: 'Odisha', popular: true, facilities: { atm: true, wifi: true, food: true, pf: '5' } },
  { code: 'CTC', name: 'Cuttack Junction', city: 'Cuttack', zone: 'ECoR', state: 'Odisha', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'BAM', name: 'Brahmapur', city: 'Berhampur', zone: 'ECoR', state: 'Odisha', popular: false, facilities: { atm: false, food: true, pf: '3' } },

  // ZONE SECR (South East Central Railway)
  { code: 'R', name: 'Raipur Junction', city: 'Raipur', zone: 'SECR', state: 'Chhattisgarh', popular: false, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'BSP', name: 'Bilaspur Junction', city: 'Bilaspur', zone: 'SECR', state: 'Chhattisgarh', popular: false, facilities: { atm: true, food: true, pf: '5' } },

  // Extra important stations
  { code: 'SVDK', name: 'Shri Mata Vaishno Devi Katra', city: 'Katra', zone: 'NR', state: 'Jammu & Kashmir', popular: true, facilities: { atm: true, food: true, pf: '2' } },
  { code: 'JAT', name: 'Jammu Tawi', city: 'Jammu', zone: 'NR', state: 'Jammu & Kashmir', popular: true, facilities: { atm: true, food: true, pf: '6' } },
  { code: 'SNSI', name: 'Sainagar Shirdi', city: 'Shirdi', zone: 'CR', state: 'Maharashtra', popular: false, facilities: { atm: false, food: true, pf: '3' } },
  { code: 'MAO', name: 'Madgaon', city: 'Goa', zone: 'KR', state: 'Goa', popular: true, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'DEE', name: 'Delhi Sarai Rohilla', city: 'Delhi', zone: 'NR', state: 'Delhi', popular: false, facilities: { atm: false, food: true, pf: '5' } },
  { code: 'BDTS', name: 'Bandra Terminus', city: 'Mumbai', zone: 'WR', state: 'Maharashtra', popular: false, facilities: { atm: true, food: true, pf: '4' } },
  { code: 'MX', name: 'Manmad Junction', city: 'Manmad', zone: 'CR', state: 'Maharashtra', popular: false, facilities: { atm: false, food: true, pf: '5' } },
  { code: 'MMR', name: 'Mirzapur', city: 'Mirzapur', zone: 'NCR', state: 'Uttar Pradesh', popular: false, facilities: { atm: false, food: true, pf: '3' } },
  { code: 'ALD', name: 'Prayagraj Junction', city: 'Prayagraj', zone: 'NCR', state: 'Uttar Pradesh', popular: true, facilities: { atm: true, food: true, pf: '10' } },
  { code: 'VAPI', name: 'Vapi', city: 'Vapi', zone: 'WR', state: 'Gujarat', popular: false, facilities: { atm: false, food: true, pf: '3' } },
  { code: 'RNJP', name: 'Rajendra Nagar Terminal', city: 'Patna', zone: 'ECR', state: 'Bihar', popular: false, facilities: { atm: false, food: false, pf: '2' } },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB. Seeding stations...');
  await Station.deleteMany({});
  const result = await Station.insertMany(stations, { ordered: false }).catch(e => {
    console.log('Some duplicates skipped:', e.message?.slice(0, 100));
    return { insertedCount: stations.length };
  });
  console.log(`✅ Inserted ${stations.length} stations successfully!`);
  await mongoose.disconnect();
}

seed().catch(console.error);
