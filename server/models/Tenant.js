const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
    },

    // 🔥 Plan Reference
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true
    },

    // 🔥 Subscription Status
    subscriptionStatus: {
      type: String,
      enum: ["active", "suspended", "cancelled"],
      default: "active"
    },

    // 🔥 Free Trial
    trialEndsAt: {
      type: Date
    },

    isTrialActive: {
      type: Boolean,
      default: true
    },

    // 🔥 Razorpay Subscription
    razorpaySubscriptionId: {
      type: String
    },

    // 🔥 Track billing cycle
    currentPeriodEnd: {
      type: Date
    },

    // Optional
    billingEmail: {
      type: String
    }

  },
  { timestamps: true }
);

module.exports = mongoose.model("Tenant", tenantSchema);