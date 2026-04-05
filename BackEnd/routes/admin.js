const express = require('express');
const router = express.Router();
const ac = require('../controllers/adminController');
const { adminAuthMiddleware, requireRole } = require('../middleware/adminAuthMiddleware');

const auth = adminAuthMiddleware;
const financeOps = requireRole('finance', 'operations');
const opsOnly = requireRole('operations');

// Stats
router.get('/stats', auth, ac.getStats);  // legacy
router.get('/stats/overview', auth, ac.getOverviewStats);
router.get('/stats/revenue-trend', auth, ac.getRevenueTrend);
router.get('/stats/booking-split', auth, ac.getBookingSplit);

// Bookings
router.get('/bookings', auth, ac.getBookings);
router.put('/bookings/:id/cancel', auth, requireRole('operations'), ac.cancelBooking);
router.put('/bookings/:id/confirm', auth, requireRole('operations'), ac.confirmBooking);
router.put('/bookings/:id/refund', auth, financeOps, ac.refundBooking);

// Customers / Users
router.get('/users', auth, ac.getUsers);
router.get('/users/:id', auth, ac.getUserById);
router.delete('/users/:id', auth, requireRole('operations'), ac.deleteUser);
router.put('/users/:id/promote', auth, ac.promoteUser);
router.put('/users/:id/block', auth, requireRole('operations'), ac.blockUser);

// Finance
router.get('/finance/revenue', auth, ac.getFinanceStats);
router.get('/finance/transactions', auth, ac.getTransactions);

// Coupons
router.get('/coupons', auth, ac.getCoupons);
router.post('/coupons', auth, requireRole('operations', 'content'), ac.createCoupon);
router.put('/coupons/:id', auth, requireRole('operations', 'content'), ac.updateCoupon);
router.delete('/coupons/:id', auth, requireRole('operations', 'content'), ac.deleteCoupon);

// Support
router.get('/support', auth, ac.getSupportTickets);
router.post('/support', auth, ac.createSupportTicket);
router.put('/support/:id/reply', auth, requireRole('support', 'operations'), ac.replyToTicket);
router.put('/support/:id/status', auth, requireRole('support', 'operations'), ac.updateTicketStatus);

// Logs
router.get('/logs', auth, ac.getActivityLogs);

// Admin Users
router.get('/admin-users', auth, ac.getAdminUsers);

module.exports = router;
