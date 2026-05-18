const { Schema, model, models } = require("mongoose");

const jobScoreConfigSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, unique: true },
    resumeWeight: { type: Number, default: 0.5 },
    interviewWeight: { type: Number, default: 0.5 },
  },
  { timestamps: true, collection: "job_score_configs" },
);

module.exports = models.JobScoreConfig || model("JobScoreConfig", jobScoreConfigSchema);
