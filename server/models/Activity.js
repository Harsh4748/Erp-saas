const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    tenantId: mongoose.Schema.Types.ObjectId,
    action: String,
    user: String,
    isRead: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);