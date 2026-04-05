const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET + '_admin';

const adminAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No admin token provided.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, ADMIN_JWT_SECRET);
    const admin = await AdminUser.findById(decoded.adminId).select('-password');
    if (!admin || !admin.is_active) {
      return res.status(401).json({ error: 'Admin account not found or inactive.' });
    }
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired admin token.' });
  }
};

// Role-based access helper
const requireRole = (...roles) => (req, res, next) => {
  if (!req.admin) return res.status(401).json({ error: 'Not authenticated.' });
  if (req.admin.role === 'super_admin') return next(); // super admin bypasses all
  if (!roles.includes(req.admin.role)) {
    return res.status(403).json({ error: `Access denied. Requires: ${roles.join(' or ')}.` });
  }
  next();
};

module.exports = { adminAuthMiddleware, requireRole };
