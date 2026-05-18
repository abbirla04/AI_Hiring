const express = require("express");
const mongoose = require("mongoose");

const Job = require("../../models/Job");
const Application = require("../../models/Application");
const JobScoreConfig = require("../../models/JobScoreConfig");
const JobInterviewSet = require("../../models/JobInterviewSet");
const InterviewSet = require("../../models/InterviewSet");
const User = require("../../models/User");
const Activity = require("../../models/Activity");

const { requireAuth, optionalAuth } = require("../../auth/middleware");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");
const {
  jobToRecruiter,
  applicationToRecruiterDetail,
} = require("../../utils/transform");
const { computeFitScore } = require("../../scoring/fitScore");

const router = express.Router();

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

/* -------------------- Jobs CRUD -------------------- */

// GET /api/v1/jobs — recruiters get their own jobs; public (no auth) gets published jobs.
// Pass ?shape=platform to receive the extra fields the recruiter "platform"
// pages need (skills_required, location, salary, company_name).
router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const filter =
      req.user && req.user.role === "recruiter"
        ? { recruiterId: req.user.id }
        : { status: "published" };
    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    const platform = req.query.shape === "platform";
    res.json(
      jobs.map((j) => {
        const base = jobToRecruiter(j);
        return platform
          ? {
              ...base,
              skills_required: j.skillsRequired || [],
              location: j.location || "",
              salary: j.salary || "",
              company_name: j.companyName || "",
            }
          : base;
      }),
    );
  }),
);

// GET /api/v1/jobs/:jobId/platform-applications  — populated candidate side
router.get(
  "/:jobId/platform-applications",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job || String(job.recruiterId) !== req.user.id) throw new HttpError(404, "Job not found");

    const apps = await Application.find({ jobId: job._id })
      .sort({ createdAt: -1 })
      .populate("candidateId", "name email");

    res.json(
      apps.map((a) => ({
        _id: String(a._id),
        status: a.status,
        createdAt: a.createdAt.toISOString(),
        candidateId: a.candidateId
          ? {
              _id: String(a.candidateId._id),
              name: a.candidateId.name || a.candidateName || "",
              email: a.candidateId.email || a.candidateEmail || "",
            }
          : a.candidateEmail || "",
      })),
    );
  }),
);

// POST /api/v1/jobs — recruiter only.
router.post(
  "/",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const { title, description, requirements, status, companyName, skillsRequired, location, salary } = req.body || {};
    if (!title?.trim() || !description?.trim()) {
      throw new HttpError(400, "title and description are required");
    }
    const recruiter = await User.findById(req.user.id);
    const job = await Job.create({
      title,
      description,
      requirements: requirements ?? null,
      status: status || "published",
      recruiterId: req.user.id,
      companyName: companyName || recruiter?.companyName || "",
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : [],
      location: location || "",
      salary: salary || "",
    });

    Activity.create({
      recruiterId: req.user.id,
      eventType: "job_created",
      entityType: "job",
      entityId: String(job._id),
      message: `Created job "${job.title}"`,
    }).catch(() => {});

    res.status(201).json(jobToRecruiter(job));
  }),
);

// GET /api/v1/jobs/:jobId — public.
router.get(
  "/:jobId",
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job) throw new HttpError(404, "Job not found");
    res.json(jobToRecruiter(job));
  }),
);

// PATCH /api/v1/jobs/:jobId — recruiter (owner) only.
router.patch(
  "/:jobId",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job) throw new HttpError(404, "Job not found");
    if (String(job.recruiterId) !== req.user.id) throw new HttpError(403, "Not your job");

    const { title, description, requirements, status, skillsRequired, location, salary } = req.body || {};
    if (title !== undefined) job.title = title;
    if (description !== undefined) job.description = description;
    if (requirements !== undefined) job.requirements = requirements;
    if (status !== undefined) job.status = status;
    if (skillsRequired !== undefined) job.skillsRequired = skillsRequired;
    if (location !== undefined) job.location = location;
    if (salary !== undefined) job.salary = salary;
    await job.save();
    res.json(jobToRecruiter(job));
  }),
);

// DELETE /api/v1/jobs/:jobId
router.delete(
  "/:jobId",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job) throw new HttpError(404, "Job not found");
    if (String(job.recruiterId) !== req.user.id) throw new HttpError(403, "Not your job");
    await job.deleteOne();
    res.status(204).end();
  }),
);

/* -------------------- Applications under a job -------------------- */

// POST /api/v1/jobs/:jobId/applications — apply (no auth required by frontend).
router.post(
  "/:jobId/applications",
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job) throw new HttpError(404, "Job not found");

    const { candidate_name, candidate_email } = req.body || {};
    if (!candidate_email) throw new HttpError(400, "candidate_email is required");

    // Find or create a "lightweight" candidate user keyed by email so the
    // recruiter dashboard can join applications back to a person.
    const normEmail = String(candidate_email).toLowerCase().trim();
    let candidate = await User.findOne({ email: normEmail });
    if (!candidate) {
      candidate = await User.create({
        name: candidate_name || normEmail.split("@")[0],
        email: normEmail,
        passwordHash: "", // public apply — no login set yet
        role: "candidate",
      });
    }

    const existing = await Application.findOne({ jobId: job._id, candidateId: candidate._id });
    if (existing) throw new HttpError(409, "Already applied to this job");

    const application = await Application.create({
      jobId: job._id,
      candidateId: candidate._id,
      candidateName: candidate_name || candidate.name,
      candidateEmail: normEmail,
      status: "applied",
    });

    Activity.create({
      recruiterId: job.recruiterId,
      eventType: "application_created",
      entityType: "application",
      entityId: String(application._id),
      message: `New application from ${application.candidateName} for "${job.title}"`,
    }).catch(() => {});

    res.status(201).json({
      id: String(application._id),
      job_id: String(job._id),
      candidate_name: application.candidateName || null,
      candidate_email: application.candidateEmail,
      status: application.status,
      created_at: application.createdAt.toISOString(),
      updated_at: application.updatedAt.toISOString(),
    });
  }),
);

// GET /api/v1/jobs/:jobId/applications — recruiter view.
router.get(
  "/:jobId/applications",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job || String(job.recruiterId) !== req.user.id) throw new HttpError(404, "Job not found");

    const apps = await Application.find({ jobId: job._id }).sort({ createdAt: -1 }).populate("candidateId");
    res.json(apps.map((a) => applicationToRecruiterDetail(a, a.candidateId)));
  }),
);

// GET /api/v1/jobs/:jobId/ranked-applications
router.get(
  "/:jobId/ranked-applications",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.jobId)) throw new HttpError(404, "Job not found");
    const job = await Job.findById(req.params.jobId);
    if (!job || String(job.recruiterId) !== req.user.id) throw new HttpError(404, "Job not found");

    const config = await JobScoreConfig.findOne({ jobId: job._id });
    const weights = {
      resumeWeight: config?.resumeWeight ?? 0.5,
      interviewWeight: config?.interviewWeight ?? 0.5,
    };

    const apps = await Application.find({ jobId: job._id }).populate("candidateId");
    const ranked = apps.map((a) => {
      const resumeScore = a.aiResumeScore ?? a.fitScore?.resumeScore ?? 0;
      const interviewScore = a.aiInterviewScore ?? a.fitScore?.interviewScore ?? 0;
      const fitScore = computeFitScore(resumeScore, interviewScore, weights);
      return {
        application_id: String(a._id),
        candidate_name: a.candidateName || a.candidateId?.name || "",
        candidate_email: a.candidateEmail || a.candidateId?.email || "",
        overall_score: resumeScore,
        resume_score: resumeScore,
        interview_score: interviewScore,
        fit_score: fitScore,
        stage: a.status,
      };
    });
    ranked.sort((a, b) => b.fit_score - a.fit_score);
    res.json(ranked);
  }),
);

// GET / PATCH /api/v1/jobs/:jobId/score-config
router.get(
  "/:jobId/score-config",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const jobId = req.params.jobId;
    if (!isValidObjectId(jobId)) throw new HttpError(404, "Job not found");
    let config = await JobScoreConfig.findOne({ jobId });
    if (!config) config = await JobScoreConfig.create({ jobId });
    res.json({
      id: String(config._id),
      job_id: String(config.jobId),
      resume_weight: config.resumeWeight,
      interview_weight: config.interviewWeight,
      created_at: config.createdAt.toISOString(),
      updated_at: config.updatedAt.toISOString(),
    });
  }),
);

router.patch(
  "/:jobId/score-config",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const { resume_weight, interview_weight } = req.body || {};
    const jobId = req.params.jobId;
    if (!isValidObjectId(jobId)) throw new HttpError(404, "Job not found");
    const config = await JobScoreConfig.findOneAndUpdate(
      { jobId },
      {
        $set: {
          resumeWeight: Number(resume_weight ?? 0.5),
          interviewWeight: Number(interview_weight ?? 0.5),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    res.json({
      id: String(config._id),
      job_id: String(config.jobId),
      resume_weight: config.resumeWeight,
      interview_weight: config.interviewWeight,
      created_at: config.createdAt.toISOString(),
      updated_at: config.updatedAt.toISOString(),
    });
  }),
);

// GET /api/v1/jobs/:jobId/analytics
router.get(
  "/:jobId/analytics",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const jobId = req.params.jobId;
    if (!isValidObjectId(jobId)) throw new HttpError(404, "Job not found");
    const apps = await Application.find({ jobId });
    const scores = apps.map((a) => a.fitScore?.fitScore ?? a.aiResumeScore ?? 0).filter((n) => n > 0);
    const sum = scores.reduce((s, n) => s + n, 0);
    res.json({
      applications: apps.length,
      average_score: scores.length ? Math.round((sum / scores.length) * 10) / 10 : 0,
      top_score: scores.length ? Math.max(...scores) : 0,
      bottom_score: scores.length ? Math.min(...scores) : 0,
    });
  }),
);

/* -------------------- Job ↔ InterviewSet links -------------------- */

router.get(
  "/:jobId/interview-sets",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const jobId = req.params.jobId;
    if (!isValidObjectId(jobId)) throw new HttpError(404, "Job not found");
    const links = await JobInterviewSet.find({ jobId }).populate("interviewSetId");
    res.json(
      links.map((l) => ({
        id: String(l._id),
        job_id: String(l.jobId),
        interview_set: l.interviewSetId
          ? {
              id: String(l.interviewSetId._id),
              name: l.interviewSetId.name,
              description: l.interviewSetId.description ?? null,
              created_at: l.interviewSetId.createdAt.toISOString(),
              updated_at: l.interviewSetId.updatedAt.toISOString(),
            }
          : null,
      })),
    );
  }),
);

router.post(
  "/:jobId/interview-sets",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const jobId = req.params.jobId;
    const { interview_set_id } = req.body || {};
    if (!isValidObjectId(jobId) || !isValidObjectId(interview_set_id)) {
      throw new HttpError(400, "Invalid id");
    }
    const set = await InterviewSet.findById(interview_set_id);
    if (!set) throw new HttpError(404, "Interview set not found");
    const link = await JobInterviewSet.findOneAndUpdate(
      { jobId, interviewSetId: interview_set_id },
      { $setOnInsert: { jobId, interviewSetId: interview_set_id } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    res.status(201).json({
      id: String(link._id),
      job_id: String(link.jobId),
      interview_set: {
        id: String(set._id),
        name: set.name,
        description: set.description ?? null,
        created_at: set.createdAt.toISOString(),
        updated_at: set.updatedAt.toISOString(),
      },
    });
  }),
);

router.delete(
  "/:jobId/interview-sets/:interviewSetId",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const { jobId, interviewSetId } = req.params;
    if (!isValidObjectId(jobId) || !isValidObjectId(interviewSetId)) {
      throw new HttpError(400, "Invalid id");
    }
    await JobInterviewSet.deleteOne({ jobId, interviewSetId });
    res.status(204).end();
  }),
);

module.exports = router;
