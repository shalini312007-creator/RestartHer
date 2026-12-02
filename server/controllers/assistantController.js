// server/controllers/assistantController.js
const { answer, start } = require('../services/assistant/assistantService');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/assistant/start  (guests and logged-in users)
const getStart = asyncHandler(async (req, res) => {
  const data = await start(req.user);
  res.json({ success: true, ...data });
});

// POST /api/assistant/message  (guests and logged-in users)
const postMessage = asyncHandler(async (req, res) => {
  const data = await answer(req.body.message.trim(), req.user);
  res.json({ success: true, ...data });
});

module.exports = { getStart, postMessage };