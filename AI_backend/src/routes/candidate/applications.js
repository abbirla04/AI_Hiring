const express = require("express");
const mongoose = require("mongoose");

const Application = require("../../models/Application");
const Job = require("../../models/Job");
const User = require("../../models/User");
const Activity = require("../../models/Activity");

const { requireAuth } = require("../../auth/middleware");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");
const { applicationToCandidate } = require("../../utils/transform");

const router = express.Router();

const ok = (data, message) => ({ success: true, data, ...(message ? { message } : {}) });

// POST /api/application/apply  body: { candidateId, jobId }
router.post(
  "/apply",
  requireAuth("candidate"),
  asyncHandler(async (req, res) => {
    const { candidateId, jobId } = req.body || {};
    if (req.user.id !== candidateId) throw new HttpError(403, "Mismatched candidateId");
    if (!mongoose.isValidObjectId(jobId)) throw new HttpError(400, "Invalid jobId");

    const job = await Job.findById(jobId);
    if (!job) throw new HttpError(404, "Job not found");

    const candidate = await User.findById(candidateId);
    if (!candidate) throw new HttpError(404, "Candidate not found");

    const exists = await Application.findOne({ jobId, candidateId });
    if (exists) throw new HttpError(409, "Already applied to this job");

    const application = await Application.create({
      jobId,
      candidateId,
      candidateName: candidate.name,
      candidateEmail: candidate.email,
      status: "applied",
    });

    Activity.create({
      recruiterId: job.recruiterId,
      eventType: "application_created",
      entityType: "application",
      entityId: String(application._id),
      message: `New application from ${candidate.name} for "${job.title}"`,
    }).catch(() => {});

    res.status(201).json(ok({ application: applicationToCandidate(application) }, "Applied"));
  }),
);

// GET /api/application/candidate/:id
router.get(
  "/candidate/:id",
  requireAuth("candidate"),
  asyncHandler(async (req, res) => {
    if (req.user.id !== req.params.id) throw new HttpError(403, "Cannot view another candidate");
    const list = await Application.find({ candidateId: req.params.id })
      .sort({ createdAt: -1 })
      .populate("jobId");
    res.json(ok({ applications: list.map(applicationToCandidate) }));
  }),
);

module.exports = router;
