// server/routes/jobRoutes.js
// Maps job URLs to controller functions.
// Public: search and view. Employer only: create, edit, delete, my jobs.

const express = require('express');
const {
  searchJobs,
  getJob,
  getMyJobs,
  getMyJob,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { validateCreateJob, validateUpdateJob } = require('../validators/jobValidator');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', searchJobs);

// Employer only (must stay above '/:id')
router.get('/mine/list', protect, authorize('employer'), getMyJobs);
router.get('/mine/:id', protect, authorize('employer'), getMyJob);

// Public
router.get('/:id', getJob);

// Employer only
router.post('/', protect, authorize('employer'), validateCreateJob, createJob);
router.put('/:id', protect, authorize('employer'), validateUpdateJob, updateJob);
router.delete('/:id', protect, authorize('employer'), deleteJob);

module.exports = router;