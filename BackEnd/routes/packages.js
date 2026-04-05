const express = require('express');
const router = express.Router();
const pc = require('../controllers/packageController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', pc.searchPackages);
router.get('/featured', pc.getFeaturedPackages);
router.get('/:slug', pc.getPackageBySlug);
router.post('/', authMiddleware, adminMiddleware, pc.createPackage);
router.put('/:id', authMiddleware, adminMiddleware, pc.updatePackage);
router.delete('/:id', authMiddleware, adminMiddleware, pc.deletePackage);

module.exports = router;
