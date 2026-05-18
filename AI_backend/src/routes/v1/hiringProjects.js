const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const Job = require("../../models/Job");
const Activity = require("../../models/Activity");

const { requireAuth } = require("../../auth/middleware");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 10 * 1024 * 1024 } });

/**
 * A "hiring project" in this codebase IS a Job record. The wizard endpoints
 * are convenience wrappers — `initialize` creates a Job, `configure` is a
 * no-op acknowledgement (extend later as needed).
 */

// GET /api/v1/hiring-projects
router.get(
  "/",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const jobs = await Job.find({ recruiterId: req.user.id }).sort({ createdAt: -1 });
    res.json(
      jobs.map((j) => ({
        id: String(j._id),
        title: j.title,
        companyName: j.companyName || "",
        createdAt: j.createdAt.toISOString(),
      })),
    );
  }),
);

// POST /api/v1/hiring-projects/wizard/upload-jd
router.post(
  "/wizard/upload-jd",
  requireAuth("recruiter"),
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, "file is required");
    let extractedText = "";
    try {
      // Best-effort plain-text read; PDF/DOCX parsing can be wired in later.
      const buf = fs.readFileSync(req.file.path);
      extractedText = buf.toString("utf8").slice(0, 50_000);
      if (/[^\x09\x0A\x0D\x20-\x7E]/.test(extractedText.slice(0, 200))) {
        // Looks like binary — don't return garbage to the UI.
        extractedText = "";
      }
    } catch {
      extractedText = "";
    }
    res.json({
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      extractedText,
    });
  }),
);

// POST /api/v1/hiring-projects/wizard/initialize
router.post(
  "/wizard/initialize",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    let title;
    let description;
    let projectName;

    if (body.mode === "job_description") {
      title = body.visibleJobTitle || body.projectName || "Untitled Project";
      description = body.jobDescriptionText || "";
      projectName = body.projectName || title;
      if (!description.trim()) throw new HttpError(400, "jobDescriptionText is required");
    } else if (body.mode === "job_title") {
      title = body.jobTitle;
      description = `${body.jobTitle}${body.department ? ` · ${body.department}` : ""}${
        body.location ? ` · ${body.location}` : ""
      }${body.employmentType ? ` · ${body.employmentType}` : ""}`;
      projectName = body.projectName || body.visibleJobTitle || title;
      if (!title?.trim()) throw new HttpError(400, "jobTitle is required");
    } else if (body.mode === "duplicate_existing") {
      if (!mongoose.isValidObjectId(body.sourceProjectId)) {
        throw new HttpError(400, "sourceProjectId is required");
      }
      const source = await Job.findById(body.sourceProjectId);
      if (!source || String(source.recruiterId) !== req.user.id) {
        throw new HttpError(404, "Source project not found");
      }
      title = body.newProjectName || `${source.title} (copy)`;
      description = source.description;
      projectName = title;
    } else {
      throw new HttpError(400, "Unknown wizard mode");
    }

    const job = await Job.create({
      title,
      description,
      status: "published",
      recruiterId: req.user.id,
    });

    Activity.create({
      recruiterId: req.user.id,
      eventType: "job_created",
      entityType: "job",
      entityId: String(job._id),
      message: `Created hiring project "${job.title}"`,
    }).catch(() => {});

    res.status(201).json({ projectId: String(job._id), projectTitle: projectName });
  }),
);

// POST /api/v1/hiring-projects/wizard/configure
router.post(
  "/wizard/configure",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const { projectId } = req.body || {};
    if (!mongoose.isValidObjectId(projectId)) throw new HttpError(400, "Invalid projectId");
    const job = await Job.findById(projectId);
    if (!job || String(job.recruiterId) !== req.user.id) throw new HttpError(404, "Project not found");
    // Configuration flags are accepted but currently no-op. Persist later if needed.
    res.json({ configured: true });
  }),
);

module.exports = router;
