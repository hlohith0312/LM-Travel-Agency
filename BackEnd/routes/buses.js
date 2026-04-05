const express = require('express');
const router = express.Router();
const bc = require('../controllers/busController');
const protect = require('../middleware/authMiddleware');

router.get('/cities', bc.getCities);
router.get('/search', bc.searchBuses);
router.get('/:id/seats', bc.getSeatAvailability);
router.post('/book', protect, bc.bookSeats);
router.get('/booking/:id', protect, bc.getBooking);
router.get('/track/:id', bc.trackBus);
router.get('/operator/:id/reviews', bc.getOperatorReviews);

module.exports = router;
