const express = require("express");

const Job = require("../../models/Job");
const Application = require("../../models/Application");
const { requireAuth } = require("../../auth/middleware");
const { asyncHandler } = require("../../utils/asyncHandler");

const router = express.Router();

// GET /api/v1/search?q=...
router.get(
  "/",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const q = String(req.query.q ?? "").trim();
    if (!q) return res.json({ jobs: [], candidates: [] });

    const rx = new RegExp(escapeRegex(q), "i");

    const jobs = await Job.find({ recruiterId: req.user.id, title: rx }).limit(8);
    const apps = await Application.find({
      $or: [{ candidateName: rx }, { candidateEmail: rx }],
    })
      .limit(8)
      .populate({ path: "jobId", match: { recruiterId: req.user.id } });

    res.json({
      jobs: jobs.map((j) => ({ id: String(j._id), title: j.title })),
      candidates: apps
        .filter((a) => a.jobId) // drop ones whose job isn't this recruiter's
        .map((a) => ({ application_id: String(a._id), name: a.candidateName || a.candidateEmail })),
    });
  }),
);

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = router;
