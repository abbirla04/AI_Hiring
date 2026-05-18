const { Schema, model, models } = require("mongoose");

const questionSchema = new Schema(
  {
    questionText: { type: String, required: true },
    evaluationDimension: { type: String, required: true },
  },
  { timestamps: true },
);

const interviewSetSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    recruiterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    questions: { type: [questionSchema], default: [] },
  },
  { timestamps: true, collection: "interview_sets" },
);

module.exports = models.InterviewSet || model("InterviewSet", interviewSetSchema);
