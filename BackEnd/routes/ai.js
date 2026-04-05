const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/itinerary', authMiddleware, aiController.generateItinerary);
router.post('/chat', aiController.chat);
router.post('/budget', authMiddleware, aiController.estimateBudget);

module.exports = router;
