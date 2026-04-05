const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/trainController');

// Station search
router.get('/stations', ctrl.searchStations);

// Station departure/arrival board
router.get('/station/:code/board', ctrl.getStationBoard);

// Train search between stations
router.get('/search', ctrl.searchTrains);

// Seat availability for a specific train + date
router.get('/:number/availability', ctrl.getSeatAvailability);

// Train schedule (all stops)
router.get('/:number/schedule', ctrl.getTrainSchedule);

// Live running status (calls RapidAPI + fallback)
router.get('/:number/running-status', ctrl.getRunningStatus);

// PNR status
router.get('/pnr/:pnr', ctrl.getPNRStatus);

// Get single train by number
router.get('/:number', ctrl.getTrainByNumber);

module.exports = router;
