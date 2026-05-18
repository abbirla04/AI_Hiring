const express = require("express");

const Activity = require("../../models/Activity");
const Application = require("../../models/Application");
const Job = require("../../models/Job");
const { requireAuth } = require("../../auth/middleware");
const { asyncHandler } = require("../../utils/asyncHandler");

const router = express.Router();

// GET /api/v1/recruiter/activity
router.get(
  "/activity",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const events = await Activity.find({ recruiterId: req.user.id }).sort({ createdAt: -1 }).limit(50);
    res.json(
      events.map((e) => ({
        id: String(e._id),
        event_type: e.eventType,
        entity_type: e.entityType,
        entity_id: e.entityId,
        message: e.message,
        created_at: e.createdAt.toISOString(),
      })),
    );
  }),
);

/**
 * GET /api/v1/recruiter/candidates
 * Returns every applicant across all jobs owned by the recruiter, joined with
 * the candidate user record. Optional `?stage=` filter (case-insensitive).
 * Used by the dynamic Candidates pages to replace the demoData.ts hardcodes.
 */
router.get(
  "/candidates",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const stage = req.query.stage ? String(req.query.stage).toLowerCase() : null;

    const myJobs = await Job.find({ recruiterId: req.user.id }).select("_id title companyName");
    const jobIds = myJobs.map((j) => j._id);
    if (!jobIds.length) return res.json({ candidates: [], jobs: [] });

    const filter = { jobId: { $in: jobIds } };
    if (stage) filter.status = stage;

    const apps = await Application.find(filter)
      .sort({ createdAt: -1 })
      .populate("candidateId", "name email skills experience aiResumeScore resumeUrl")
      .populate("jobId", "title companyName");

    const candidates = apps.map((a) => {
      const c = a.candidateId;
      const j = a.jobId;
      const score =
        a.fitScore?.fitScore ??
        a.aiResumeScore ??
        (c && typeof c === "object" ? c.aiResumeScore : null) ??
        null;
      return {
        applicationId: String(a._id),
        candidateId: c && typeof c === "object" ? String(c._id) : String(c || ""),
        name: (c && typeof c === "object" && c.name) || a.candidateName || "Candidate",
        email: (c && typeof c === "object" && c.email) || a.candidateEmail || "",
        skills: (c && typeof c === "object" && Array.isArray(c.skills)) ? c.skills : [],
        experience: (c && typeof c === "object" && c.experience) || 0,
        score: typeof score === "number" ? score : null,
        stage: a.status,
        appliedAt: a.createdAt.toISOString(),
        job:
          j && typeof j === "object"
            ? { id: String(j._id), title: j.title, companyName: j.companyName }
            : null,
      };
    });

    res.json({
      candidates,
      jobs: myJobs.map((j) => ({ id: String(j._id), title: j.title })),
    });
  }),
);

module.exports = router;
