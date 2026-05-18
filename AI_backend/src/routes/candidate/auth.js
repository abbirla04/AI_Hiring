const express = require("express");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const User = require("../../models/User");
const { signToken } = require("../../auth/jwt");
const { requireAuth } = require("../../auth/middleware");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");
const { candidateProfile } = require("../../utils/transform");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 10 * 1024 * 1024 } });

const ok = (data, message) => ({ success: true, data, ...(message ? { message } : {}) });

/* -------------------- Candidate auth -------------------- */

// POST /api/candidate/register
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password, skills, experience } = req.body || {};
    if (!name || !email || !password) {
      throw new HttpError(400, "name, email, password are required");
    }
    const normEmail = String(email).toLowerCase().trim();
    const existing = await User.findOne({ email: normEmail });
    if (existing && existing.passwordHash) {
      throw new HttpError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const candidate = existing
      ? await User.findByIdAndUpdate(
          existing._id,
          {
            $set: {
              name,
              passwordHash,
              role: "candidate",
              skills: Array.isArray(skills) ? skills : [],
              experience: Number(experience ?? 0),
            },
          },
          { new: true },
        )
      : await User.create({
          name,
          email: normEmail,
          passwordHash,
          role: "candidate",
          skills: Array.isArray(skills) ? skills : [],
          experience: Number(experience ?? 0),
        });

    const token = signToken({ sub: String(candidate._id), role: "candidate", email: candidate.email });
    res.status(201).json(ok({ token, candidate: candidateProfile(candidate) }));
  }),
);

// POST /api/candidate/login
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) throw new HttpError(400, "email and password are required");
    const candidate = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!candidate || candidate.role !== "candidate" || !candidate.passwordHash) {
      throw new HttpError(401, "Invalid credentials");
    }
    const valid = await bcrypt.compare(password, candidate.passwordHash);
    if (!valid) throw new HttpError(401, "Invalid credentials");
    const token = signToken({ sub: String(candidate._id), role: "candidate", email: candidate.email });
    res.json(ok({ token, candidate: candidateProfile(candidate) }));
  }),
);

/* -------------------- Candidate profile -------------------- */

// GET /api/candidate/profile/:id
router.get(
  "/profile/:id",
  requireAuth("candidate"),
  asyncHandler(async (req, res) => {
    if (req.user.id !== req.params.id) throw new HttpError(403, "Cannot view another candidate");
    const candidate = await User.findById(req.params.id);
    if (!candidate) throw new HttpError(404, "Profile not found");
    res.json(ok({ candidate: candidateProfile(candidate) }));
  }),
);

// POST /api/candidate/resume — multipart "resume" file
router.post(
  "/resume",
  requireAuth("candidate"),
  upload.single("resume"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, "resume file is required");
    const candidate = await User.findById(req.user.id);
    if (!candidate) throw new HttpError(404, "Candidate not found");
    const resumeUrl = `/uploads/${req.file.filename}`;
    candidate.resumeUrl = resumeUrl;
    await candidate.save();
    res.json(ok({ resumeUrl }));
  }),
);

module.exports = router;
