const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const Application = require("../../models/Application");
const ScheduledInterview = require("../../models/ScheduledInterview");
const Activity = require("../../models/Activity");

const { requireAuth } = require("../../auth/middleware");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");
const { applicationToRecruiterDetail } = require("../../utils/transform");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 10 * 1024 * 1024 } });

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

/* -------------------- Application detail -------------------- */

router.get(
  "/:id",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const app = await Application.findById(req.params.id).populate("candidateId");
    if (!app) throw new HttpError(404, "Application not found");
    res.json(applicationToRecruiterDetail(app, app.candidateId));
  }),
);

// PATCH /api/v1/applications/:id  — body: { stage }
router.patch(
  "/:id",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const app = await Application.findById(req.params.id);
    if (!app) throw new HttpError(404, "Application not found");

    const { stage, status } = req.body || {};
    const next = stage || status;
    if (next) app.status = next;
    await app.save();

    Activity.create({
      recruiterId: req.user.id,
      eventType: "application_stage_changed",
      entityType: "application",
      entityId: String(app._id),
      message: `Moved ${app.candidateName || "candidate"} to ${app.status}`,
    }).catch(() => {});

    res.status(204).end();
  }),
);

// GET /api/v1/applications/:id/score
router.get(
  "/:id/score",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const app = await Application.findById(req.params.id);
    if (!app) throw new HttpError(404, "Application not found");
    const overall = app.fitScore?.fitScore ?? app.aiResumeScore ?? 0;
    res.json({
      overall_score: overall,
      dimensions: {
        resume: app.aiResumeScore ?? 0,
        interview: app.aiInterviewScore ?? 0,
      },
      summary: "AI-assessed composite score for this application.",
      model_version: "stub-v1",
    });
  }),
);

// POST /api/v1/applications/:id/interview-questions  — placeholder generator
router.post(
  "/:id/interview-questions",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const app = await Application.findById(req.params.id);
    if (!app) throw new HttpError(404, "Application not found");
    res.json({
      questions: [
        "Walk me through a project you are proud of and the trade-offs you made.",
        "Describe a time you disagreed with a teammate. How did you resolve it?",
        "What attracted you to this role specifically?",
      ],
    });
  }),
);

// POST /api/v1/applications/:id/resume — multipart upload
router.post(
  "/:id/resume",
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const app = await Application.findById(req.params.id);
    if (!app) throw new HttpError(404, "Application not found");
    if (!req.file) throw new HttpError(400, "file is required");

    const artifactId = crypto.randomBytes(8).toString("hex");
    app.resumeArtifactId = artifactId;
    await app.save();

    res.json({ artifact_id: artifactId, filename: req.file.originalname, size: req.file.size });
  }),
);

/* -------------------- Scheduled interviews -------------------- */

router.get(
  "/:id/interviews",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const list = await ScheduledInterview.find({ applicationId: req.params.id }).sort({ scheduledAt: 1 });
    res.json(list.map(scheduledToJson));
  }),
);

router.post(
  "/:id/interviews",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, "Application not found");
    const { scheduled_at, duration_minutes, interviewer_name, meeting_link, notes } = req.body || {};
    if (!scheduled_at) throw new HttpError(400, "scheduled_at is required");
    const created = await ScheduledInterview.create({
      applicationId: req.params.id,
      scheduledAt: new Date(scheduled_at),
      durationMinutes: duration_minutes ?? 30,
      interviewerName: interviewer_name || "",
      meetingLink: meeting_link || "",
      notes: notes ?? null,
    });
    res.status(201).json(scheduledToJson(created));
  }),
);

function scheduledToJson(s) {
  return {
    id: String(s._id),
    application_id: String(s.applicationId),
    scheduled_at: s.scheduledAt.toISOString(),
    duration_minutes: s.durationMinutes,
    interviewer_name: s.interviewerName,
    meeting_link: s.meetingLink,
    notes: s.notes,
    created_at: s.createdAt.toISOString(),
    updated_at: s.updatedAt.toISOString(),
  };
}

module.exports = router;
