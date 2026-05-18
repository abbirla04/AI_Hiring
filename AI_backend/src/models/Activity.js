const { Schema, model, models } = require("mongoose");

const activitySchema = new Schema(
  {
    recruiterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    eventType: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true, collection: "activity_events" },
);

module.exports = models.Activity || model("Activity", activitySchema);
