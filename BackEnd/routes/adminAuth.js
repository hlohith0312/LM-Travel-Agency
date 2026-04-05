const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');
const ActivityLog = require('../models/ActivityLog');

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET + '_admin';
const { adminAuthMiddleware } = require('../middleware/adminAuthMiddleware');

// POST /api/admin/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const admin = await AdminUser.findOne({ email: email.toLowerCase().trim() });
    if (!admin || !admin.is_active) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    // Update last login
    admin.last_login = new Date();
    await admin.save();

    // Log activity
    try {
      await ActivityLog.create({
        admin_id: admin._id,
        admin_name: admin.name,
        admin_role: admin.role,
        action: 'Admin Login',
        target: 'System',
        details: `Logged in via admin panel`,
        ip: req.ip
      });
    } catch (_) {}

    const token = jwt.sign(
      { adminId: admin._id, role: admin.role },
      ADMIN_JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({
      token,
      admin: admin.toJSON()
    });
  } catch (err) { next(err); }
});

// GET /api/admin/auth/me
router.get('/me', adminAuthMiddleware, (req, res) => {
  res.json({ admin: req.admin });
});

module.exports = router;
