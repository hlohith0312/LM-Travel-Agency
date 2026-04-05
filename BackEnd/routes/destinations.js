const express = require('express');
const router = express.Router();
const dc = require('../controllers/destinationController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', dc.getAllDestinations);
router.get('/featured', dc.getFeaturedDestinations);
router.get('/:slug', dc.getDestinationBySlug);
router.post('/', authMiddleware, adminMiddleware, dc.createDestination);
router.put('/:id', authMiddleware, adminMiddleware, dc.updateDestination);
router.delete('/:id', authMiddleware, adminMiddleware, dc.deleteDestination);

module.exports = router;
