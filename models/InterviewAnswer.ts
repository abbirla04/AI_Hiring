import { model, models, Schema, type InferSchemaType } from "mongoose";

const interviewAnswerSchema = new Schema(
  {
    candidate_id: { type: String, required: true, trim: true, index: true },
    job_id: { type: String, required: true, trim: true, index: true },
    question: { type: String, required: true, trim: true },
    transcript: { type: String, required: true, trim: true },
    score: { type: Number, required: true, min: 0, max: 10 },
    communication: { type: Number, required: true, min: 0, max: 10 },
    technical_knowledge: { type: Number, required: true, min: 0, max: 10 },
    confidence: { type: Number, required: true, min: 0, max: 10 },
    feedback: { type: String, required: true, trim: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "interview_answers" },
);

export type InterviewAnswerDoc = InferSchemaType<typeof interviewAnswerSchema>;

const InterviewAnswer =
  models.InterviewAnswer || model("InterviewAnswer", interviewAnswerSchema);

export default InterviewAnswer;
