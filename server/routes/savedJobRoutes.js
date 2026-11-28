// server/routes/savedJobRoutes.js
// Candidate only.

const express = require('express');
const { saveJob, getSavedJobs, removeSavedJob } = require('../controllers/savedJobController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('candidate'), getSavedJobs);
router.post('/:jobId', protect, authorize('candidate'), saveJob);
router.delete('/:jobId', protect, authorize('candidate'), removeSavedJob);

module.exports = router;