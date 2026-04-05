const express = require('express');
const router = express.Router();
const bc = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/', authMiddleware, bc.createBooking);
router.post('/verify-coupon', authMiddleware, bc.verifyCoupon);
router.get('/my', authMiddleware, bc.getMyBookings);
router.get('/all', authMiddleware, adminMiddleware, bc.getAllBookings);
router.get('/:id', authMiddleware, bc.getBookingById);
router.put('/:id/cancel', authMiddleware, bc.cancelBooking);
router.put('/:id/status', authMiddleware, adminMiddleware, bc.updateBookingStatus);

module.exports = router;
