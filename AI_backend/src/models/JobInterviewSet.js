const { Schema, model, models } = require("mongoose");

const jobInterviewSetSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    interviewSetId: { type: Schema.Types.ObjectId, ref: "InterviewSet", required: true },
  },
  { timestamps: true, collection: "job_interview_sets" },
);

jobInterviewSetSchema.index({ jobId: 1, interviewSetId: 1 }, { unique: true });

module.exports = models.JobInterviewSet || model("JobInterviewSet", jobInterviewSetSchema);
