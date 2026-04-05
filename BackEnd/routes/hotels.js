const express = require('express');
const router = express.Router();
const hc = require('../controllers/hotelController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', hc.searchHotels);
router.get('/slug/:slug', hc.getHotelBySlug);
router.get('/:id', hc.getHotelById);
router.post('/', authMiddleware, adminMiddleware, hc.createHotel);
router.put('/:id', authMiddleware, adminMiddleware, hc.updateHotel);
router.delete('/:id', authMiddleware, adminMiddleware, hc.deleteHotel);

module.exports = router;
