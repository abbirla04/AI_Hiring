const { Schema, model, models } = require("mongoose");

const fitScoreSchema = new Schema(
  {
    resumeScore: { type: Number, default: 0 },
    interviewScore: { type: Number, default: 0 },
    fitScore: { type: Number, default: 0 },
  },
  { _id: false },
);

const applicationSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    candidateId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },

    // Snapshot fields — captured at apply-time so the recruiter view does not
    // depend on the candidate doc still existing.
    candidateName: { type: String, default: "" },
    candidateEmail: { type: String, default: "" },

    status: {
      type: String,
      enum: ["applied", "screening", "interview", "offer", "rejected", "hired"],
      default: "applied",
      index: true,
    },

    // Scoring
    aiResumeScore: { type: Number, default: null },
    aiInterviewScore: { type: Number, default: null },
    fitScore: { type: fitScoreSchema, default: () => ({}) },

    resumeArtifactId: { type: String, default: null },
  },
  { timestamps: true, collection: "applications" },
);

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

module.exports = models.Application || model("Application", applicationSchema);
