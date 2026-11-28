// server/routes/recommendationRoutes.js
// Candidate only.

const express = require('express');
const { getRecommendations, getJobMatch } = require('../controllers/recommendationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('candidate'), getRecommendations);
router.get('/job/:id', protect, authorize('candidate'), getJobMatch);

module.exports = router;