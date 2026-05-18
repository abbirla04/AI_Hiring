const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../../models/User");
const { signToken } = require("../../auth/jwt");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");

const router = express.Router();

/**
 * POST /api/v1/auth/login
 * Body: { email, password }
 * Response: { access_token: string }
 *
 * The frontend's `lib/auth.ts::login` only consumes `access_token`.
 */
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      throw new HttpError(400, "email and password are required");
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || user.role !== "recruiter") {
      throw new HttpError(401, "Invalid credentials");
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new HttpError(401, "Invalid credentials");

    const access_token = signToken({ sub: String(user._id), role: user.role, email: user.email });
    res.json({ access_token, recruiter_id: String(user._id) });
  }),
);

/**
 * POST /api/v1/auth/register
 * Convenience for seeding a recruiter from the frontend or curl.
 * Body: { name, email, password, companyName? }
 */
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password, companyName } = req.body || {};
    if (!name || !email || !password) {
      throw new HttpError(400, "name, email and password are required");
    }
    const normEmail = String(email).toLowerCase().trim();

    const exists = await User.findOne({ email: normEmail });
    if (exists) throw new HttpError(409, "Email already registered");

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: normEmail,
      passwordHash,
      role: "recruiter",
      companyName: companyName || "",
    });

    const access_token = signToken({ sub: String(user._id), role: "recruiter", email: user.email });
    res.status(201).json({ access_token, recruiter_id: String(user._id) });
  }),
);

module.exports = router;
