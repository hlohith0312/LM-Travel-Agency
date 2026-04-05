const mongoose = require('mongoose');
const Coupon = require('../models/Coupon');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const COUPONS = [
  // Flight coupons
  { code: 'LMAIR15',    discount_type: 'percentage', value: 15, max_discount: 1500,  single_use: true,  type: 'flight',  active: true },
  { code: 'FIRSTFLIGHT',discount_type: 'fixed',       value: 500,                    single_use: true,  type: 'flight',  active: true },
  { code: 'SUMMER30',   discount_type: 'percentage', value: 30, max_discount: 3000,  single_use: true,  type: 'flight',  active: true },

  // Hotel coupons
  { code: 'LMSTAY30',   discount_type: 'percentage', value: 30, max_discount: 5000,  single_use: false, type: 'hotel',   active: true },
  { code: 'FIRSTHOTEL', discount_type: 'fixed',       value: 1000,                   single_use: true,  type: 'hotel',   active: true },
  { code: 'HOTEL25',    discount_type: 'percentage', value: 25, max_discount: 4000,  single_use: true,  type: 'hotel',   active: true },

  // Package coupons
  { code: 'LMFIRST',    discount_type: 'fixed',       value: 1000,                   single_use: true,  type: 'package', active: true },
  { code: 'FIRSTPACK',  discount_type: 'percentage', value: 10, max_discount: 2000,  single_use: true,  type: 'package', active: true },
  { code: 'MALDIVES10', discount_type: 'percentage', value: 10, max_discount: 5000,  single_use: true,  type: 'package', active: true },

  // Bus coupons
  { code: 'FIRSTBUS',   discount_type: 'fixed',       value: 250, max_discount: 250, single_use: true,  type: 'bus',     active: true },
  { code: 'GREEN',      discount_type: 'percentage', value: 10, max_discount: 1000,  single_use: false, type: 'bus',     active: true },
  { code: 'STATEBUS',   discount_type: 'fixed',       value: 100,                    single_use: false, type: 'bus',     active: true },

  // Train coupons
  { code: 'FIRSTTRAIN', discount_type: 'fixed',       value: 50,                     single_use: true,  type: 'train',   active: true },
  { code: 'TRAIN50',    discount_type: 'fixed',       value: 50,                     single_use: false, type: 'train',   active: true },

  // General coupons
  { code: 'LMCARD10',   discount_type: 'percentage', value: 10, max_discount: 5000,  single_use: false, type: 'any',     active: true },
];

async function run() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected.\n');

  for (const coupon of COUPONS) {
    await Coupon.findOneAndUpdate(
      { code: coupon.code },
      { $set: coupon },
      { upsert: true, new: true }
    );
    const disc = coupon.discount_type === 'percentage'
      ? `${coupon.value}% off`
      : `Rs.${coupon.value} off`;
    console.log(`  ${coupon.code.padEnd(12)} — ${disc} on ${coupon.type}`);
  }

  console.log(`\nDone. ${COUPONS.length} coupons seeded.`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
