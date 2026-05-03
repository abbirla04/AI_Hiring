import { model, models, Schema, type InferSchemaType } from "mongoose";

const jobSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    skillsRequired: { type: [String], default: [] },
    location: { type: String, default: "", trim: true },
    salary: { type: String, default: "", trim: true },
    recruiterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyName: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { collection: "jobs" },
);

export type JobDoc = InferSchemaType<typeof jobSchema>;

const Job = models.Job || model("Job", jobSchema);

export default Job;
