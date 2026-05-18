import { model, models, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: ["candidate", "recruiter"], required: true, index: true },
    // Optional but useful for recommendation logic.
    skills: { type: [String], default: [] },
  },
  { timestamps: true, collection: "users" },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

const User = models.User || model("User", userSchema);

export default User;
