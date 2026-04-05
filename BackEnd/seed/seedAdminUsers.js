const mongoose = require('mongoose');
const path = require('path');
const AdminUser = require('../models/AdminUser');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const ADMIN_USERS = [
  { name: 'Rajesh Kumar',   email: 'super@lmtravel.com',   password: 'Admin@123', role: 'super_admin', phone: '+91 98765 43210', avatar_initials: 'RK' },
  { name: 'Meera Singh',    email: 'ops@lmtravel.com',     password: 'Admin@123', role: 'operations',  phone: '+91 98765 43211', avatar_initials: 'MS' },
  { name: 'Aryan Gupta',   email: 'finance@lmtravel.com', password: 'Admin@123', role: 'finance',     phone: '+91 98765 43212', avatar_initials: 'AG' },
  { name: 'Priya Sharma',   email: 'support@lmtravel.com', password: 'Admin@123', role: 'support',     phone: '+91 98765 43213', avatar_initials: 'PS' },
];

async function seed() {
  console.log('🔗 Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected.\n');

  for (const data of ADMIN_USERS) {
    const existing = await AdminUser.findOne({ email: data.email });
    if (existing) {
      console.log(`⚠️  Already exists: ${data.email} (${data.role})`);
      continue;
    }
    const admin = new AdminUser(data);
    await admin.save();
    console.log(`✅ Created: ${data.email} → ${data.role}`);
  }

  console.log('\n🎉 Admin accounts ready!');
  console.log('═══════════════════════════════════════');
  console.log('  Email                     | Password ');
  console.log('═══════════════════════════════════════');
  for (const u of ADMIN_USERS) {
    console.log(`  ${u.email.padEnd(26)}| ${u.password}`);
  }
  console.log('═══════════════════════════════════════');
  console.log('  Login at: http://localhost:5173/admin/login');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
