// server/routes/skillGapRoutes.js
// Candidate only.

const express = require('express');
const { getJobGap, getGapSummary } = require('../controllers/skillGapController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/summary', protect, authorize('candidate'), getGapSummary);
router.get('/job/:id', protect, authorize('candidate'), getJobGap);

module.exports = router;