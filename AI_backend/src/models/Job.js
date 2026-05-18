const { Schema, model, models } = require("mongoose");

const jobSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    requirements: { type: String, default: null },
    skillsRequired: { type: [String], default: [] },
    location: { type: String, default: "" },
    salary: { type: String, default: "" },
    companyName: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "published",
      index: true,
    },
    recruiterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true, collection: "jobs" },
);

module.exports = models.Job || model("Job", jobSchema);
