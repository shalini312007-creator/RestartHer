// server/routes/profileRoutes.js
// Candidate profile URLs. Candidate role only.

const express = require('express');
const { getMyProfile, updateMyProfile } = require('../controllers/profileController');
const { validateProfile } = require('../validators/profileValidator');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, authorize('candidate'), getMyProfile);
router.put('/me', protect, authorize('candidate'), validateProfile, updateMyProfile);

module.exports = router;