require('dotenv').config();
const mongoose = require('mongoose');
const TrainSchedule = require('../models/TrainSchedule');

const schedules = [
  {
    train_number: '12951',
    train_name: 'MUMBAI RAJDHANI',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '16:25', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '9' },
      { station_code: 'MTJ',  station_name: 'Mathura Junction', city: 'Mathura', arrival_time: '18:18', departure_time: '18:20', day: 1, distance_from_origin: 141, halt_minutes: 2, platform: '3' },
      { station_code: 'AGC',  station_name: 'Agra Cantt', city: 'Agra', arrival_time: '19:06', departure_time: '19:08', day: 1, distance_from_origin: 188, halt_minutes: 2, platform: '1' },
      { station_code: 'GWL',  station_name: 'Gwalior Junction', city: 'Gwalior', arrival_time: '20:30', departure_time: '20:32', day: 1, distance_from_origin: 304, halt_minutes: 2, platform: '2' },
      { station_code: 'JHS',  station_name: 'Jhansi Junction', city: 'Jhansi', arrival_time: '21:35', departure_time: '21:40', day: 1, distance_from_origin: 403, halt_minutes: 5, platform: '1' },
      { station_code: 'BPL',  station_name: 'Bhopal Junction', city: 'Bhopal', arrival_time: '00:50', departure_time: '00:55', day: 2, distance_from_origin: 703, halt_minutes: 5, platform: '1' },
      { station_code: 'ET',   station_name: 'Itarsi Junction', city: 'Itarsi', arrival_time: '02:00', departure_time: '02:05', day: 2, distance_from_origin: 793, halt_minutes: 5, platform: '2' },
      { station_code: 'BSL',  station_name: 'Bhusawal Junction', city: 'Bhusawal', arrival_time: '04:35', departure_time: '04:40', day: 2, distance_from_origin: 1024, halt_minutes: 5, platform: '1' },
      { station_code: 'ST',   station_name: 'Surat', city: 'Surat', arrival_time: '06:11', departure_time: '06:13', day: 2, distance_from_origin: 1240, halt_minutes: 2, platform: '1' },
      { station_code: 'BCT',  station_name: 'Mumbai Central', city: 'Mumbai', arrival_time: '08:15', departure_time: 'Dest', day: 2, distance_from_origin: 1384, halt_minutes: 0, platform: '1' },
    ]
  },
  {
    train_number: '12952',
    train_name: 'MUMBAI RAJDHANI',
    stops: [
      { station_code: 'BCT',  station_name: 'Mumbai Central', city: 'Mumbai', arrival_time: 'Source', departure_time: '17:00', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '1' },
      { station_code: 'ST',   station_name: 'Surat', city: 'Surat', arrival_time: '18:50', departure_time: '18:52', day: 1, distance_from_origin: 144, halt_minutes: 2, platform: '1' },
      { station_code: 'BSL',  station_name: 'Bhusawal Junction', city: 'Bhusawal', arrival_time: '21:05', departure_time: '21:10', day: 1, distance_from_origin: 360, halt_minutes: 5, platform: '1' },
      { station_code: 'ET',   station_name: 'Itarsi Junction', city: 'Itarsi', arrival_time: '23:35', departure_time: '23:40', day: 1, distance_from_origin: 591, halt_minutes: 5, platform: '2' },
      { station_code: 'BPL',  station_name: 'Bhopal Junction', city: 'Bhopal', arrival_time: '00:45', departure_time: '00:50', day: 2, distance_from_origin: 681, halt_minutes: 5, platform: '1' },
      { station_code: 'JHS',  station_name: 'Jhansi Junction', city: 'Jhansi', arrival_time: '03:00', departure_time: '03:05', day: 2, distance_from_origin: 981, halt_minutes: 5, platform: '1' },
      { station_code: 'AGC',  station_name: 'Agra Cantt', city: 'Agra', arrival_time: '04:37', departure_time: '04:39', day: 2, distance_from_origin: 1196, halt_minutes: 2, platform: '1' },
      { station_code: 'MTJ',  station_name: 'Mathura Junction', city: 'Mathura', arrival_time: '05:20', departure_time: '05:22', day: 2, distance_from_origin: 1243, halt_minutes: 2, platform: '3' },
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: '07:35', departure_time: 'Dest', day: 2, distance_from_origin: 1384, halt_minutes: 0, platform: '16' },
    ]
  },
  {
    train_number: '12301',
    train_name: 'HOWRAH RAJDHANI',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '16:55', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '16' },
      { station_code: 'CNB',  station_name: 'Kanpur Central', city: 'Kanpur', arrival_time: '20:15', departure_time: '20:20', day: 1, distance_from_origin: 440, halt_minutes: 5, platform: '1' },
      { station_code: 'PRYJ', station_name: 'Prayagraj Junction', city: 'Prayagraj', arrival_time: '22:15', departure_time: '22:25', day: 1, distance_from_origin: 634, halt_minutes: 10, platform: '5' },
      { station_code: 'PNBE', station_name: 'Patna Junction', city: 'Patna', arrival_time: '01:05', departure_time: '01:10', day: 2, distance_from_origin: 1004, halt_minutes: 5, platform: '1' },
      { station_code: 'DHN',  station_name: 'Dhanbad Junction', city: 'Dhanbad', arrival_time: '04:30', departure_time: '04:35', day: 2, distance_from_origin: 1213, halt_minutes: 5, platform: '2' },
      { station_code: 'HWH',  station_name: 'Howrah Junction', city: 'Kolkata', arrival_time: '09:55', departure_time: 'Dest', day: 2, distance_from_origin: 1446, halt_minutes: 0, platform: '9' },
    ]
  },
  {
    train_number: '22439',
    train_name: 'NDLS SHRI MATA VD KATRA VB',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '06:00', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '1' },
      { station_code: 'UMB',  station_name: 'Ambala Cantt', city: 'Ambala', arrival_time: '08:19', departure_time: '08:21', day: 1, distance_from_origin: 199, halt_minutes: 2, platform: '1' },
      { station_code: 'CDG',  station_name: 'Chandigarh', city: 'Chandigarh', arrival_time: '09:02', departure_time: '09:05', day: 1, distance_from_origin: 248, halt_minutes: 3, platform: '1' },
      { station_code: 'JAT',  station_name: 'Jammu Tawi', city: 'Jammu', arrival_time: '11:25', departure_time: '11:30', day: 1, distance_from_origin: 596, halt_minutes: 5, platform: '1' },
      { station_code: 'SVDK', station_name: 'Shri Mata Vaishno Devi Katra', city: 'Katra', arrival_time: '12:00', departure_time: 'Dest', day: 1, distance_from_origin: 655, halt_minutes: 0, platform: '1' },
    ]
  },
  {
    train_number: '12001',
    train_name: 'BHOPAL SHATABDI',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '06:00', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '4' },
      { station_code: 'AGC',  station_name: 'Agra Cantt', city: 'Agra', arrival_time: '08:00', departure_time: '08:05', day: 1, distance_from_origin: 188, halt_minutes: 5, platform: '2' },
      { station_code: 'JHS',  station_name: 'Jhansi Junction', city: 'Jhansi', arrival_time: '09:55', departure_time: '10:00', day: 1, distance_from_origin: 403, halt_minutes: 5, platform: '1' },
      { station_code: 'GWL',  station_name: 'Gwalior Junction', city: 'Gwalior', arrival_time: '10:48', departure_time: '10:50', day: 1, distance_from_origin: 303, halt_minutes: 2, platform: '2' },
      { station_code: 'BPL',  station_name: 'Bhopal Junction', city: 'Bhopal', arrival_time: '13:45', departure_time: 'Dest', day: 1, distance_from_origin: 704, halt_minutes: 0, platform: '1' },
    ]
  },
  {
    train_number: '12013',
    train_name: 'AMRITSAR SHATABDI',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '07:20', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '3' },
      { station_code: 'UMB',  station_name: 'Ambala Cantt', city: 'Ambala', arrival_time: '09:35', departure_time: '09:37', day: 1, distance_from_origin: 199, halt_minutes: 2, platform: '2' },
      { station_code: 'LDH',  station_name: 'Ludhiana Junction', city: 'Ludhiana', arrival_time: '10:50', departure_time: '10:52', day: 1, distance_from_origin: 314, halt_minutes: 2, platform: '2' },
      { station_code: 'JUC',  station_name: 'Jalandhar City', city: 'Jalandhar', arrival_time: '11:40', departure_time: '11:42', day: 1, distance_from_origin: 369, halt_minutes: 2, platform: '3' },
      { station_code: 'ASR',  station_name: 'Amritsar Junction', city: 'Amritsar', arrival_time: '13:10', departure_time: 'Dest', day: 1, distance_from_origin: 449, halt_minutes: 0, platform: '1' },
    ]
  },
  {
    train_number: '12621',
    train_name: 'TAMIL NADU EXPRESS',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '22:30', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '6' },
      { station_code: 'AGC',  station_name: 'Agra Cantt', city: 'Agra', arrival_time: '01:22', departure_time: '01:25', day: 2, distance_from_origin: 188, halt_minutes: 3, platform: '1' },
      { station_code: 'JHS',  station_name: 'Jhansi Junction', city: 'Jhansi', arrival_time: '04:02', departure_time: '04:07', day: 2, distance_from_origin: 403, halt_minutes: 5, platform: '1' },
      { station_code: 'BPL',  station_name: 'Bhopal Junction', city: 'Bhopal', arrival_time: '07:15', departure_time: '07:20', day: 2, distance_from_origin: 704, halt_minutes: 5, platform: '2' },
      { station_code: 'NGP',  station_name: 'Nagpur Junction', city: 'Nagpur', arrival_time: '12:30', departure_time: '12:40', day: 2, distance_from_origin: 1093, halt_minutes: 10, platform: '1' },
      { station_code: 'BZA',  station_name: 'Vijayawada Junction', city: 'Vijayawada', arrival_time: '20:25', departure_time: '20:35', day: 2, distance_from_origin: 1652, halt_minutes: 10, platform: '1' },
      { station_code: 'MAS',  station_name: 'Chennai Central', city: 'Chennai', arrival_time: '07:00', departure_time: 'Dest', day: 3, distance_from_origin: 2194, halt_minutes: 0, platform: '7' },
    ]
  },
  {
    train_number: '12505',
    train_name: 'NORTH EAST EXPRESS',
    stops: [
      { station_code: 'NDLS', station_name: 'New Delhi', city: 'New Delhi', arrival_time: 'Source', departure_time: '09:30', day: 1, distance_from_origin: 0, halt_minutes: 0, platform: '4' },
      { station_code: 'CNB',  station_name: 'Kanpur Central', city: 'Kanpur', arrival_time: '12:50', departure_time: '12:55', day: 1, distance_from_origin: 440, halt_minutes: 5, platform: '2' },
      { station_code: 'PNBE', station_name: 'Patna Junction', city: 'Patna', arrival_time: '18:30', departure_time: '18:35', day: 1, distance_from_origin: 1004, halt_minutes: 5, platform: '3' },
      { station_code: 'KIUL', station_name: 'Kiul Junction', city: 'Kiul', arrival_time: '20:32', departure_time: '20:35', day: 1, distance_from_origin: 1133, halt_minutes: 3, platform: '2' },
      { station_code: 'MFP',  station_name: 'Muzaffarpur Junction', city: 'Muzaffarpur', arrival_time: '22:15', departure_time: '22:20', day: 1, distance_from_origin: 1156, halt_minutes: 5, platform: '3' },
      { station_code: 'GHY',  station_name: 'Guwahati', city: 'Guwahati', arrival_time: '03:50', departure_time: 'Dest', day: 3, distance_from_origin: 2022, halt_minutes: 0, platform: '1' },
    ]
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected. Seeding train schedules...');
  await TrainSchedule.deleteMany({});
  const result = await TrainSchedule.insertMany(schedules);
  console.log(`✅ Inserted ${result.length} train schedules!`);
  await mongoose.disconnect();
}
seed().catch(console.error);
