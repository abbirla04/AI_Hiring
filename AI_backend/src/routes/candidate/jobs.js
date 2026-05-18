const express = require("express");

const Job = require("../../models/Job");
const { asyncHandler } = require("../../utils/asyncHandler");
const { jobToCandidate } = require("../../utils/transform");

const router = express.Router();

// GET /api/jobs — public, returns published jobs in the candidate-facing shape.
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const jobs = await Job.find({ status: "published" }).sort({ createdAt: -1 });
    res.json({ success: true, data: { jobs: jobs.map(jobToCandidate) } });
  }),
);

module.exports = router;
