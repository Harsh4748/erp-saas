const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    tenantId: mongoose.Schema.Types.ObjectId,
    action: String,
    title: String,
    message: String,
    link: String,
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    user: String,
    isRead: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);