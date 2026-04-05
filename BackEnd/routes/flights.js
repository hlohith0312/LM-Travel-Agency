const express = require('express');
const router = express.Router();
const fc = require('../controllers/flightController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', fc.searchFlights);
router.get('/:id', fc.getFlightById);
router.post('/', authMiddleware, adminMiddleware, fc.createFlight);
router.put('/:id', authMiddleware, adminMiddleware, fc.updateFlight);
router.delete('/:id', authMiddleware, adminMiddleware, fc.deleteFlight);

module.exports = router;
