import { model, models, Schema, type InferSchemaType } from "mongoose";

const applicationSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    candidateId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: {
      type: String,
      enum: ["applied", "interview", "offer"],
      default: "applied",
      index: true,
    },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { collection: "applications" },
);

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

export type ApplicationDoc = InferSchemaType<typeof applicationSchema>;

const Application = models.Application || model("Application", applicationSchema);

export default Application;
