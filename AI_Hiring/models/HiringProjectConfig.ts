import { model, models, Schema, type InferSchemaType } from "mongoose";

const hiringProjectConfigSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, unique: true, index: true },
    recruiterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    creationMethod: {
      type: String,
      enum: ["job_description", "job_title", "duplicate_existing"],
      required: true,
    },
    duplicatedFromJobId: { type: Schema.Types.ObjectId, ref: "Job", default: null },
    jobDescriptionText: { type: String, default: "" },
    jobDescriptionFileName: { type: String, default: "" },
    jobTitle: { type: String, default: "" },
    department: { type: String, default: "" },
    location: { type: String, default: "" },
    employmentType: { type: String, default: "" },
    cvEvaluationEnabled: { type: Boolean, default: null },
    aiInterviewEnabled: { type: Boolean, default: null },
    interviewSetType: {
      type: String,
      enum: ["from_job_description", "from_scratch", "use_existing", "duplicate_existing", ""],
      default: "",
    },
    interviewSetSourceId: { type: String, default: "" },
  },
  { timestamps: true, collection: "hiring_project_configs" },
);

export type HiringProjectConfigDoc = InferSchemaType<typeof hiringProjectConfigSchema>;

const HiringProjectConfig =
  models.HiringProjectConfig || model("HiringProjectConfig", hiringProjectConfigSchema);

export default HiringProjectConfig;
