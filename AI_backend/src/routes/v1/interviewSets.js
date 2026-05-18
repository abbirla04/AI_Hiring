const express = require("express");
const mongoose = require("mongoose");

const InterviewSet = require("../../models/InterviewSet");
const { requireAuth } = require("../../auth/middleware");
const { asyncHandler, HttpError } = require("../../utils/asyncHandler");

const router = express.Router();

const summarize = (s) => ({
  id: String(s._id),
  name: s.name,
  description: s.description ?? null,
  created_at: s.createdAt.toISOString(),
  updated_at: s.updatedAt.toISOString(),
});

const detail = (s) => ({
  ...summarize(s),
  questions: (s.questions || []).map((q) => ({
    id: String(q._id),
    question_text: q.questionText,
    evaluation_dimension: q.evaluationDimension,
  })),
});

// GET /api/v1/interview-sets
router.get(
  "/",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const sets = await InterviewSet.find({ recruiterId: req.user.id }).sort({ createdAt: -1 });
    res.json(sets.map(summarize));
  }),
);

// POST /api/v1/interview-sets
router.post(
  "/",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    const { name, description, questions } = req.body || {};
    if (!name?.trim()) throw new HttpError(400, "name is required");
    if (!Array.isArray(questions)) throw new HttpError(400, "questions must be an array");
    const set = await InterviewSet.create({
      name,
      description: description ?? null,
      recruiterId: req.user.id,
      questions: questions.map((q) => ({
        questionText: q.question_text,
        evaluationDimension: q.evaluation_dimension,
      })),
    });
    res.status(201).json(detail(set));
  }),
);

// GET /api/v1/interview-sets/:id
router.get(
  "/:id",
  requireAuth("recruiter"),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, "Not found");
    const set = await InterviewSet.findOne({ _id: req.params.id, recruiterId: req.user.id });
    if (!set) throw new HttpError(404, "Not found");
    res.json(detail(set));
  }),
);

module.exports = router;
