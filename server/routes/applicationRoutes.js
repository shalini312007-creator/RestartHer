// server/routes/applicationRoutes.js
// Candidate: apply, list own, withdraw. Employer: view and update applications to own jobs.

const express = require('express');
const {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplications,
  getApplication,
  updateStatus,
} = require('../controllers/applicationController');
const { validateApply, validateStatusUpdate } = require('../validators/applicationValidator');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Candidate
router.post('/', protect, authorize('candidate'), validateApply, applyToJob);
router.get('/mine', protect, authorize('candidate'), getMyApplications);
router.put('/:id/withdraw', protect, authorize('candidate'), withdrawApplication);

// Employer
router.get('/job/:jobId', protect, authorize('employer'), getJobApplications);
router.get('/:id', protect, authorize('employer'), getApplication);
router.put('/:id/status', protect, authorize('employer'), validateStatusUpdate, updateStatus);

module.exports = router;