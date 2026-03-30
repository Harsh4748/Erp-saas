const Tenant = require("../models/Tenant");
const Plan = require("../models/Plan");
const { sendEmail } = require("../utils/email");

exports.handleWebhook = async (req, res) => {
  try {
    const event = req.body.event;

    // 🔥 Payment Failed
    if (event === "payment.failed") {

      const payment = req.body.payload.payment.entity;

      const tenant = await Tenant.findOne({
        razorpaySubscriptionId: payment.subscription_id
      });

      if (tenant) {

        const freePlan = await Plan.findOne({ name: "Free" });

        tenant.plan = freePlan._id;
        tenant.subscriptionStatus = "suspended";
        tenant.isTrialActive = false;

        await tenant.save();

        console.log("Tenant downgraded due to failed payment");

        // send notification email
        try {
          const { sendEmail } = require("../utils/email");
          if (tenant.billingEmail) {
            await sendEmail({
              to: tenant.billingEmail,
              subject: "Payment Failed",
              text: `Dear ${tenant.companyName},\n\nYour recent payment attempt failed and your account has been downgraded to the Free plan. Please update your payment information to continue using the paid features.`
            });
          }
        } catch (err) {
          console.error("Failed to send payment failure email", err);
        }

        // email notification
        if (tenant.billingEmail) {
          try {
            await sendEmail({
              to: tenant.billingEmail,
              subject: "Payment Failed - Account Suspended",
              text: `Your recent payment failed and your account has been suspended. Please update your payment details.`
            });
          } catch (err) {
            console.error("Failed to send failure email", err);
          }
        }
      }
    }

    res.status(200).json({ status: "Webhook processed" });

  } catch (error) {
    console.error("WEBHOOK ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};