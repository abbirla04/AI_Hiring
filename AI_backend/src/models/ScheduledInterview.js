const { Schema, model, models } = require("mongoose");

const scheduledInterviewSchema = new Schema(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 30 },
    interviewerName: { type: String, default: "" },
    meetingLink: { type: String, default: "" },
    notes: { type: String, default: null },
  },
  { timestamps: true, collection: "scheduled_interviews" },
);

module.exports = models.ScheduledInterview || model("ScheduledInterview", scheduledInterviewSchema);
