const { Schema, model, models } = require("mongoose");

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["candidate", "recruiter"], required: true, index: true },

    // Recruiter-only
    companyName: { type: String, default: "" },

    // Candidate-only
    skills: { type: [String], default: [] },
    experience: { type: Number, default: 0 },
    resumeUrl: { type: String, default: "" },
    aiResumeScore: { type: Number, default: null },
  },
  { timestamps: true, collection: "users" },
);

module.exports = models.User || model("User", userSchema);
