const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const Tenant = require("../models/Tenant");

router.get("/protected", protect, tenantMiddleware, (req, res) => {
  res.json({
    message: "Multi-tenant route working 🔥",
    tenantId: req.tenantId
  });
});
router.get("/billing", protect, async (req, res) => {
  const tenant = await Tenant.findById(req.tenantId).populate("plan");

  res.json({
    companyName: tenant.companyName,
    plan: tenant.plan.name,
    subscriptionStatus: tenant.subscriptionStatus,
    trialEndsAt: tenant.trialEndsAt,
    isTrialActive: tenant.isTrialActive
  });
});
module.exports = router;
