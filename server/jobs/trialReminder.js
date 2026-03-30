const cron = require("node-cron");
const Tenant = require("../models/Tenant");
const { sendEmail } = require("../utils/email");

cron.schedule("0 0 * * *", async () => {
  const today = new Date();

  const tenants = await Tenant.find({
    isTrialActive: true
  });

  for (const t of tenants) {
    const daysLeft = Math.ceil(
      (t.trialEndsAt - today) / (1000 * 60 * 60 * 24)
    );

    if (daysLeft === 3) {
      console.log(`Send reminder email to ${t.companyName}`);
      try {
        await sendEmail({
          to: t.billingEmail || "",
          subject: "Your trial expires in 3 days",
          text: `Hello ${t.companyName}, your free trial will expire in 3 days. Please consider upgrading to continue using the service.`
        });
      } catch (err) {
        console.error("Error sending trial email", err);
      }
    }
  }
});