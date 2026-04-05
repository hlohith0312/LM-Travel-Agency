/**
 * seedFlights.js — Real Indian Domestic + International Flight Data
 * Covers 150+ routes with correct IATA, airline formats, fare tiers
 */
const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const Flight = require('../models/Flight');

// Helpers
const addMin = (hhmm, mins) => {
  const [h, m] = hhmm.split(':').map(Number);
  const total = h * 60 + m + mins;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
const durStr = (m) => `${Math.floor(m / 60)}h ${m % 60 > 0 ? (m % 60) + 'm' : ''}`.trim();
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

// Fare tiers factory
const fareTiers = (base, airline) => {
  const airlines_checkin = { '6E': 15, 'AI': 25, 'SG': 15, 'QP': 15, 'EK': 30, 'SQ': 30, 'TG': 30, '9W': 25 };
  const checkin = airlines_checkin[airline] || 15;
  const cabin = airline === 'AI' || airline === 'EK' || airline === 'SQ' || airline === 'TG' ? 8 : 7;
  return [
    {
      class_type: 'Economy', fare_name: 'Saver',
      price: base,
      seats_available: rnd(3, 18),
      baggage_cabin: `${cabin} kg`, baggage_checkin: `${checkin} kg`,
      meal_included: airline === 'AI' || airline === 'EK' || airline === 'SQ' || airline === 'TG',
      cancellation_fee: 3500, date_change_fee: 3000,
      refundable: false, seat_selection_free: false
    },
    {
      class_type: 'Economy', fare_name: 'Flexi',
      price: Math.round(base * 1.22),
      seats_available: rnd(2, 12),
      baggage_cabin: `${cabin} kg`, baggage_checkin: `${checkin + 5} kg`,
      meal_included: true,
      cancellation_fee: 2000, date_change_fee: 1500,
      refundable: true, seat_selection_free: true
    },
    {
      class_type: 'Economy', fare_name: 'Super Flexi',
      price: Math.round(base * 1.55),
      seats_available: rnd(1, 8),
      baggage_cabin: `${cabin} kg`, baggage_checkin: `${checkin + 10} kg`,
      meal_included: true,
      cancellation_fee: 0, date_change_fee: 0,
      refundable: true, seat_selection_free: true
    }
  ];
};

// Route factory
const route = (from, fc, fromC, to, tc, toC, dep, durMin, code, num, price, stops = 0, stopCode = null, isIntl = false, terminal_dep = null, terminal_arr = null, status = 'On Time') => {
  const arr = addMin(dep, durMin);
  return {
    from: fromC, from_city: fromC, from_code: fc,
    to: toC, to_city: toC, to_code: tc,
    airline: { '6E': 'IndiGo', 'AI': 'Air India', 'SG': 'SpiceJet', 'QP': 'Akasa Air', 'EK': 'Emirates', 'SQ': 'Singapore Airlines', 'TG': 'Thai Airways' }[code] || code,
    airline_code: code,
    flight_no: `${code}-${num}`, flight_number: `${code}-${num}`,
    departure_time: dep, arrival_time: arr,
    duration: durStr(durMin), duration_minutes: durMin,
    stops, stop_info: stops ? `1h 30m layover at ${stopCode}` : null,
    is_international: isIntl,
    terminal_departure: terminal_dep, terminal_arrival: terminal_arr,
    on_time_performance: rnd(78, 98),
    status,
    classes: fareTiers(price, code),
    days_of_operation: ['Daily'],
    is_featured: rnd(0, 5) === 0
  };
};

const flights = [
  // ===== DELHI ↔ MUMBAI (8 flights each direction) =====
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','06:00',130,'6E',2401,5499,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','08:30',135,'AI',101,6999,0,null,false,'T3','T2'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','10:15',140,'SG',311,4999,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','12:45',130,'QP',1801,5199,0,null,false,'T2','T1'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','15:00',135,'6E',2403,5799,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','17:30',130,'AI',103,7499,0,null,false,'T3','T2'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','19:45',135,'SG',313,5299,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BOM','BOM','Mumbai','22:00',130,'QP',1803,4899,0,null,false,'T2','T1'),
  // Mumbai → Delhi
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','06:15',130,'6E',2402,5499,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','09:00',135,'AI',102,6999,0,null,false,'T2','T3'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','11:30',130,'SG',312,4999,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','13:50',130,'QP',1802,5199,0,null,false,'T1','T2'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','16:00',135,'6E',2404,5799,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','18:30',130,'AI',104,7499,0,null,false,'T2','T3'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','20:45',130,'SG',314,5299,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','DEL','DEL','Delhi','23:00',135,'QP',1804,4899,0,null,false,'T1','T2'),

  // ===== DELHI ↔ BANGALORE (6 each) =====
  route('DEL','DEL','Delhi','BLR','BLR','Bangalore','06:30',165,'6E',501,5999,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BLR','BLR','Bangalore','09:00',170,'AI',501,7999,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','BLR','BLR','Bangalore','12:00',165,'SG',2701,5499,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BLR','BLR','Bangalore','15:30',170,'QP',2201,5699,0,null,false,'T2','T1'),
  route('DEL','DEL','Delhi','BLR','BLR','Bangalore','18:00',165,'6E',503,6299,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','BLR','BLR','Bangalore','21:00',170,'AI',503,8299,0,null,false,'T3','T1'),
  route('BLR','BLR','Bangalore','DEL','DEL','Delhi','06:00',165,'6E',502,5999,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','DEL','DEL','Delhi','08:30',170,'AI',502,7999,0,null,false,'T1','T3'),
  route('BLR','BLR','Bangalore','DEL','DEL','Delhi','11:00',165,'SG',2702,5499,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','DEL','DEL','Delhi','14:30',170,'QP',2202,5699,0,null,false,'T1','T2'),
  route('BLR','BLR','Bangalore','DEL','DEL','Delhi','17:00',165,'6E',504,6299,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','DEL','DEL','Delhi','20:30',170,'AI',504,8299,0,null,false,'T1','T3'),

  // ===== DELHI ↔ GOA (5 each) =====
  route('DEL','DEL','Delhi','GOI','GOI','Goa','06:00',150,'6E',341,4999,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','GOI','GOI','Goa','09:30',155,'AI',441,6499,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','GOI','GOI','Goa','12:15',150,'SG',5201,4699,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','GOI','GOI','Goa','16:00',155,'QP',3101,4799,0,null,false,'T2','T1'),
  route('DEL','DEL','Delhi','GOI','GOI','Goa','20:00',150,'6E',343,5299,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','DEL','DEL','Delhi','07:30',150,'6E',342,4999,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','DEL','DEL','Delhi','10:45',155,'AI',442,6499,0,null,false,'T1','T3'),
  route('GOI','GOI','Goa','DEL','DEL','Delhi','13:30',150,'SG',5202,4699,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','DEL','DEL','Delhi','17:15',155,'QP',3102,4799,0,null,false,'T1','T2'),
  route('GOI','GOI','Goa','DEL','DEL','Delhi','21:00',150,'6E',344,5299,0,null,false,'T1','T1'),

  // ===== DELHI ↔ CHENNAI (4 each) =====
  route('DEL','DEL','Delhi','MAA','MAA','Chennai','07:00',175,'6E',611,5799,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','MAA','MAA','Chennai','10:30',175,'AI',211,7499,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','MAA','MAA','Chennai','14:00',175,'SG',6301,5299,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','MAA','MAA','Chennai','19:30',175,'QP',4401,5499,0,null,false,'T2','T1'),
  route('MAA','MAA','Chennai','DEL','DEL','Delhi','08:00',175,'6E',612,5799,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','DEL','DEL','Delhi','12:00',175,'AI',212,7499,0,null,false,'T1','T3'),
  route('MAA','MAA','Chennai','DEL','DEL','Delhi','15:30',175,'SG',6302,5299,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','DEL','DEL','Delhi','20:30',175,'QP',4402,5499,0,null,false,'T1','T2'),

  // ===== MUMBAI ↔ GOA (5 each) =====
  route('BOM','BOM','Mumbai','GOI','GOI','Goa','06:00',75,'6E',2801,3299,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','GOI','GOI','Goa','09:00',75,'AI',631,4499,0,null,false,'T2','T1'),
  route('BOM','BOM','Mumbai','GOI','GOI','Goa','11:30',75,'SG',721,2999,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','GOI','GOI','Goa','15:00',80,'QP',8101,3099,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','GOI','GOI','Goa','19:30',75,'6E',2803,3499,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','BOM','BOM','Mumbai','07:30',75,'6E',2802,3299,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','BOM','BOM','Mumbai','10:00',75,'AI',632,4499,0,null,false,'T1','T2'),
  route('GOI','GOI','Goa','BOM','BOM','Mumbai','13:00',75,'SG',722,2999,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','BOM','BOM','Mumbai','16:30',80,'QP',8102,3099,0,null,false,'T1','T1'),
  route('GOI','GOI','Goa','BOM','BOM','Mumbai','20:30',75,'6E',2804,3499,0,null,false,'T1','T1'),

  // ===== MUMBAI ↔ BANGALORE (4 each) =====
  route('BOM','BOM','Mumbai','BLR','BLR','Bangalore','07:00',90,'6E',7001,4299,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','BLR','BLR','Bangalore','10:30',90,'AI',551,5999,0,null,false,'T2','T1'),
  route('BOM','BOM','Mumbai','BLR','BLR','Bangalore','14:00',90,'SG',3451,3999,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','BLR','BLR','Bangalore','18:30',90,'QP',5601,4099,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','BOM','BOM','Mumbai','08:30',90,'6E',7002,4299,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','BOM','BOM','Mumbai','12:00',90,'AI',552,5999,0,null,false,'T1','T2'),
  route('BLR','BLR','Bangalore','BOM','BOM','Mumbai','15:30',90,'SG',3452,3999,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','BOM','BOM','Mumbai','20:00',90,'QP',5602,4099,0,null,false,'T1','T1'),

  // ===== BANGALORE ↔ HYDERABAD (4 each) =====
  route('BLR','BLR','Bangalore','HYD','HYD','Hyderabad','07:00',65,'6E',4501,2799,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','HYD','HYD','Hyderabad','10:30',65,'AI',671,3999,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','HYD','HYD','Hyderabad','14:00',65,'SG',5101,2499,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','HYD','HYD','Hyderabad','18:30',65,'QP',9001,2599,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','BLR','BLR','Bangalore','08:30',65,'6E',4502,2799,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','BLR','BLR','Bangalore','12:00',65,'AI',672,3999,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','BLR','BLR','Bangalore','15:30',65,'SG',5102,2499,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','BLR','BLR','Bangalore','20:00',65,'QP',9002,2599,0,null,false,'T1','T1'),

  // ===== DELHI ↔ KOLKATA (4 each) =====
  route('DEL','DEL','Delhi','CCU','CCU','Kolkata','07:30',125,'6E',2101,4999,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','CCU','CCU','Kolkata','11:00',125,'AI',401,6499,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','CCU','CCU','Kolkata','15:00',125,'SG',3601,4699,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','CCU','CCU','Kolkata','20:00',130,'6E',2103,5299,0,null,false,'T1','T1'),
  route('CCU','CCU','Kolkata','DEL','DEL','Delhi','09:00',125,'6E',2102,4999,0,null,false,'T1','T1'),
  route('CCU','CCU','Kolkata','DEL','DEL','Delhi','13:00',125,'AI',402,6499,0,null,false,'T1','T3'),
  route('CCU','CCU','Kolkata','DEL','DEL','Delhi','17:30',125,'SG',3602,4699,0,null,false,'T1','T1'),
  route('CCU','CCU','Kolkata','DEL','DEL','Delhi','22:00',130,'6E',2104,5299,0,null,false,'T1','T1'),

  // ===== MUMBAI ↔ KOCHI (3 each) =====
  route('BOM','BOM','Mumbai','COK','COK','Kochi','08:00',95,'6E',5801,4299,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','COK','COK','Kochi','12:30',95,'AI',641,5999,0,null,false,'T2','T1'),
  route('BOM','BOM','Mumbai','COK','COK','Kochi','18:00',95,'SG',4801,3999,0,null,false,'T1','T1'),
  route('COK','COK','Kochi','BOM','BOM','Mumbai','10:00',95,'6E',5802,4299,0,null,false,'T1','T1'),
  route('COK','COK','Kochi','BOM','BOM','Mumbai','14:30',95,'AI',642,5999,0,null,false,'T1','T2'),
  route('COK','COK','Kochi','BOM','BOM','Mumbai','20:00',95,'SG',4802,3999,0,null,false,'T1','T1'),

  // ===== DELHI ↔ KOCHI (3 each) =====
  route('DEL','DEL','Delhi','COK','COK','Kochi','07:00',200,'6E',6201,6499,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','COK','COK','Kochi','11:30',200,'AI',231,8499,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','COK','COK','Kochi','17:00',205,'SG',7001,5999,0,null,false,'T1','T1'),
  route('COK','COK','Kochi','DEL','DEL','Delhi','09:00',200,'6E',6202,6499,0,null,false,'T1','T1'),
  route('COK','COK','Kochi','DEL','DEL','Delhi','13:30',200,'AI',232,8499,0,null,false,'T1','T3'),
  route('COK','COK','Kochi','DEL','DEL','Delhi','19:00',205,'SG',7002,5999,0,null,false,'T1','T1'),

  // ===== DELHI ↔ LEH (2 each - seasonal) =====
  route('DEL','DEL','Delhi','IXL','IXL','Leh','07:00',75,'6E',4101,5999,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','IXL','IXL','Leh','11:00',75,'AI',221,7999,0,null,false,'T3','T1'),
  route('IXL','IXL','Leh','DEL','DEL','Delhi','09:00',75,'6E',4102,5999,0,null,false,'T1','T1'),
  route('IXL','IXL','Leh','DEL','DEL','Delhi','13:00',75,'AI',222,7999,0,null,false,'T1','T3'),

  // ===== MUMBAI ↔ PORT BLAIR (2 each) =====
  route('BOM','BOM','Mumbai','IXZ','IXZ','Port Blair','07:00',180,'6E',8401,7999,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','IXZ','IXZ','Port Blair','14:00',185,'AI',541,9999,0,null,false,'T2','T1'),
  route('IXZ','IXZ','Port Blair','BOM','BOM','Mumbai','10:00',180,'6E',8402,7999,0,null,false,'T1','T1'),
  route('IXZ','IXZ','Port Blair','BOM','BOM','Mumbai','17:00',185,'AI',542,9999,0,null,false,'T1','T2'),

  // ===== DELHI ↔ JAIPUR (3 each) =====
  route('DEL','DEL','Delhi','JAI','JAI','Jaipur','07:00',50,'6E',2901,2299,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','JAI','JAI','Jaipur','12:00',50,'AI',601,3299,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','JAI','JAI','Jaipur','18:00',50,'SG',8001,1999,0,null,false,'T1','T1'),
  route('JAI','JAI','Jaipur','DEL','DEL','Delhi','08:30',50,'6E',2902,2299,0,null,false,'T1','T1'),
  route('JAI','JAI','Jaipur','DEL','DEL','Delhi','13:30',50,'AI',602,3299,0,null,false,'T1','T3'),
  route('JAI','JAI','Jaipur','DEL','DEL','Delhi','19:30',50,'SG',8002,1999,0,null,false,'T1','T1'),

  // ===== MUMBAI ↔ HYDERABAD (3 each) =====
  route('BOM','BOM','Mumbai','HYD','HYD','Hyderabad','07:30',90,'6E',2601,3799,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','HYD','HYD','Hyderabad','12:00',90,'AI',571,5299,0,null,false,'T2','T1'),
  route('BOM','BOM','Mumbai','HYD','HYD','Hyderabad','17:30',90,'6E',2603,3999,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','BOM','BOM','Mumbai','09:30',90,'6E',2602,3799,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','BOM','BOM','Mumbai','14:00',90,'AI',572,5299,0,null,false,'T1','T2'),
  route('HYD','HYD','Hyderabad','BOM','BOM','Mumbai','20:00',90,'6E',2604,3999,0,null,false,'T1','T1'),

  // ===== DELHI ↔ AHMEDABAD (3 each) =====
  route('DEL','DEL','Delhi','AMD','AMD','Ahmedabad','07:00',90,'6E',3201,3499,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','AMD','AMD','Ahmedabad','12:30',90,'AI',751,4999,0,null,false,'T3','T1'),
  route('DEL','DEL','Delhi','AMD','AMD','Ahmedabad','17:00',90,'SG',9201,3199,0,null,false,'T1','T1'),
  route('AMD','AMD','Ahmedabad','DEL','DEL','Delhi','09:30',90,'6E',3202,3499,0,null,false,'T1','T1'),
  route('AMD','AMD','Ahmedabad','DEL','DEL','Delhi','14:30',90,'AI',752,4999,0,null,false,'T1','T3'),
  route('AMD','AMD','Ahmedabad','DEL','DEL','Delhi','19:30',90,'SG',9202,3199,0,null,false,'T1','T1'),

  // ===== INTERNATIONAL: DELHI ↔ DUBAI (4 each) =====
  route('DEL','DEL','Delhi','DXB','DXB','Dubai','02:30',205,'AI',981,18999,0,null,true,'T3','T3'),
  route('DEL','DEL','Delhi','DXB','DXB','Dubai','09:00',210,'EK',517,29999,0,null,true,'T3','T3'),
  route('DEL','DEL','Delhi','DXB','DXB','Dubai','14:00',205,'AI',983,19499,0,null,true,'T3','T3'),
  route('DEL','DEL','Delhi','DXB','DXB','Dubai','23:59',210,'EK',519,27999,0,null,true,'T3','T3'),
  route('DXB','DXB','Dubai','DEL','DEL','Delhi','03:00',205,'AI',982,18999,0,null,true,'T3','T3'),
  route('DXB','DXB','Dubai','DEL','DEL','Delhi','10:00',210,'EK',518,29999,0,null,true,'T3','T3'),
  route('DXB','DXB','Dubai','DEL','DEL','Delhi','15:30',205,'AI',984,19499,0,null,true,'T3','T3'),
  route('DXB','DXB','Dubai','DEL','DEL','Delhi','22:30',210,'EK',520,27999,0,null,true,'T3','T3'),

  // ===== INTERNATIONAL: MUMBAI ↔ DUBAI (3 each) =====
  route('BOM','BOM','Mumbai','DXB','DXB','Dubai','01:30',195,'AI',991,17999,0,null,true,'T2','T3'),
  route('BOM','BOM','Mumbai','DXB','DXB','Dubai','08:00',195,'EK',507,28499,0,null,true,'T2','T3'),
  route('BOM','BOM','Mumbai','DXB','DXB','Dubai','20:00',195,'AI',993,18499,0,null,true,'T2','T3'),
  route('DXB','DXB','Dubai','BOM','BOM','Mumbai','03:00',195,'AI',992,17999,0,null,true,'T3','T2'),
  route('DXB','DXB','Dubai','BOM','BOM','Mumbai','09:30',195,'EK',508,28499,0,null,true,'T3','T2'),
  route('DXB','DXB','Dubai','BOM','BOM','Mumbai','22:00',195,'AI',994,18499,0,null,true,'T3','T2'),

  // ===== INTERNATIONAL: DELHI ↔ SINGAPORE (2 each) =====
  route('DEL','DEL','Delhi','SIN','SIN','Singapore','02:00',345,'AI',401,24999,0,null,true,'T3','T3'),
  route('DEL','DEL','Delhi','SIN','SIN','Singapore','23:00',345,'SQ',423,35999,0,null,true,'T3','T3'),
  route('SIN','SIN','Singapore','DEL','DEL','Delhi','09:00',330,'AI',402,24999,0,null,true,'T3','T3'),
  route('SIN','SIN','Singapore','DEL','DEL','Delhi','22:00',330,'SQ',424,35999,0,null,true,'T3','T3'),

  // ===== INTERNATIONAL: MUMBAI ↔ BANGKOK (2 each) =====
  route('BOM','BOM','Mumbai','BKK','BKK','Bangkok','01:00',255,'AI',331,22999,0,null,true,'T2','T1'),
  route('BOM','BOM','Mumbai','BKK','BKK','Bangkok','22:00',255,'TG',339,27999,0,null,true,'T2','T1'),
  route('BKK','BKK','Bangkok','BOM','BOM','Mumbai','07:30',255,'AI',332,22999,0,null,true,'T1','T2'),
  route('BKK','BKK','Bangkok','BOM','BOM','Mumbai','20:00',255,'TG',340,27999,0,null,true,'T1','T2'),

  // ===== INTERNATIONAL: DELHI ↔ KATHMANDU (2 each) =====
  route('DEL','DEL','Delhi','KTM','KTM','Kathmandu','07:00',90,'AI',211,8999,0,null,true,'T3','T1'),
  route('DEL','DEL','Delhi','KTM','KTM','Kathmandu','14:00',90,'AI',213,9499,0,null,true,'T3','T1'),
  route('KTM','KTM','Kathmandu','DEL','DEL','Delhi','09:30',90,'AI',212,8999,0,null,true,'T1','T3'),
  route('KTM','KTM','Kathmandu','DEL','DEL','Delhi','16:30',90,'AI',214,9499,0,null,true,'T1','T3'),

  // ===== EXTRA DOMESTIC ROUTES for coverage =====
  // Chennai ↔ Hyderabad
  route('MAA','MAA','Chennai','HYD','HYD','Hyderabad','07:00',65,'6E',3701,2599,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','HYD','HYD','Hyderabad','13:00',65,'AI',281,3999,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','MAA','MAA','Chennai','09:00',65,'6E',3702,2599,0,null,false,'T1','T1'),
  route('HYD','HYD','Hyderabad','MAA','MAA','Chennai','15:00',65,'AI',282,3999,0,null,false,'T1','T1'),

  // Kolkata ↔ Chennai
  route('CCU','CCU','Kolkata','MAA','MAA','Chennai','08:00',130,'6E',4201,4299,0,null,false,'T1','T1'),
  route('CCU','CCU','Kolkata','MAA','MAA','Chennai','14:00',130,'AI',311,5799,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','CCU','CCU','Kolkata','10:30',130,'6E',4202,4299,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','CCU','CCU','Kolkata','16:30',130,'AI',312,5799,0,null,false,'T1','T1'),

  // Delhi ↔ Pune
  route('DEL','DEL','Delhi','PNQ','PNQ','Pune','07:00',130,'6E',7201,4999,0,null,false,'T1','T1'),
  route('DEL','DEL','Delhi','PNQ','PNQ','Pune','15:00',130,'AI',811,6499,0,null,false,'T3','T1'),
  route('PNQ','PNQ','Pune','DEL','DEL','Delhi','09:30',130,'6E',7202,4999,0,null,false,'T1','T1'),
  route('PNQ','PNQ','Pune','DEL','DEL','Delhi','17:30',130,'AI',812,6499,0,null,false,'T1','T3'),

  // Mumbai ↔ Chennai
  route('BOM','BOM','Mumbai','MAA','MAA','Chennai','07:30',110,'6E',6101,4199,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','MAA','MAA','Chennai','14:00',110,'AI',261,5699,0,null,false,'T2','T1'),
  route('MAA','MAA','Chennai','BOM','BOM','Mumbai','10:00',110,'6E',6102,4199,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','BOM','BOM','Mumbai','16:30',110,'AI',262,5699,0,null,false,'T1','T2'),

  // Bangalore ↔ Chennai
  route('BLR','BLR','Bangalore','MAA','MAA','Chennai','07:00',55,'6E',1101,2299,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','MAA','MAA','Chennai','12:00',55,'AI',711,3499,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','BLR','BLR','Bangalore','09:00',55,'6E',1102,2299,0,null,false,'T1','T1'),
  route('MAA','MAA','Chennai','BLR','BLR','Bangalore','14:00',55,'AI',712,3499,0,null,false,'T1','T1'),

  // Delhi ↔ Chandigarh
  route('DEL','DEL','Delhi','IXC','IXC','Chandigarh','08:00',45,'6E',1601,2099,0,null,false,'T1','T1'),
  route('IXC','IXC','Chandigarh','DEL','DEL','Delhi','10:00',45,'6E',1602,2099,0,null,false,'T1','T1'),

  // Mumbai ↔ Kolkata
  route('BOM','BOM','Mumbai','CCU','CCU','Kolkata','06:30',155,'6E',5301,5499,0,null,false,'T1','T1'),
  route('BOM','BOM','Mumbai','CCU','CCU','Kolkata','13:00',155,'AI',431,6999,0,null,false,'T2','T1'),
  route('CCU','CCU','Kolkata','BOM','BOM','Mumbai','09:30',155,'6E',5302,5499,0,null,false,'T1','T1'),
  route('CCU','CCU','Kolkata','BOM','BOM','Mumbai','16:30',155,'AI',432,6999,0,null,false,'T1','T2'),

  // Kolkata ↔ Bangalore
  route('CCU','CCU','Kolkata','BLR','BLR','Bangalore','07:00',155,'6E',7501,5799,0,null,false,'T1','T1'),
  route('CCU','CCU','Kolkata','BLR','BLR','Bangalore','14:00',155,'AI',341,7299,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','CCU','CCU','Kolkata','10:00',155,'6E',7502,5799,0,null,false,'T1','T1'),
  route('BLR','BLR','Bangalore','CCU','CCU','Kolkata','17:00',155,'AI',342,7299,0,null,false,'T1','T1'),
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB. Seeding flights...');
    await Flight.deleteMany({});
    const result = await Flight.insertMany(flights);
    console.log(`✅ Inserted ${result.length} flights successfully!`);
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
