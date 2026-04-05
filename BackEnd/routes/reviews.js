const express = require('express');
const router = express.Router();
const rc = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/:type/:targetId', rc.getReviews);
router.post('/', authMiddleware, rc.createReview);
router.delete('/:id', authMiddleware, rc.deleteReview);

module.exports = router;
