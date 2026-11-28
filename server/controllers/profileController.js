// server/controllers/profileController.js
// A candidate reads and updates their own profile only.

const CandidateProfile = require('../models/CandidateProfile');
const asyncHandler = require('../utils/asyncHandler');

// Fields a candidate is allowed to set. Anything else in the body is ignored.
const ALLOWED_FIELDS = [
  'headline',
  'summary',
  'phone',
  'currentLocation',
  'totalExperienceYears',
  'skills',
  'experience',
  'careerBreak',
  'preferences',
  'privacy',
];

const pickAllowed = (body) => {
  const data = {};
  ALLOWED_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key];
  });
  return data;
};

// Remove duplicate skills (same name), keeping the first one
const dedupeSkills = (skills) => {
  const seen = new Set();
  return skills.filter((s) => {
    const key = String(s.name).trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// GET /api/profile/me  (candidate)
const getMyProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await CandidateProfile.create({ user: req.user._id });
  }
  res.json({ success: true, profile });
});

// PUT /api/profile/me  (candidate)
const updateMyProfile = asyncHandler(async (req, res) => {
  const data = pickAllowed(req.body);
  if (Array.isArray(data.skills)) {
    data.skills = dedupeSkills(data.skills);
  }

  let profile = await CandidateProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ user: req.user._id });
  }

  profile.set(data);
  await profile.save();

  res.json({ success: true, profile });
});

module.exports = { getMyProfile, updateMyProfile };