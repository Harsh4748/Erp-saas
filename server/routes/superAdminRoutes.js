const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const Tenant = require("../models/Tenant");
const { getRevenueMetrics } = require("../controllers/superAdminController");

// 🔒 Superadmin middleware
const superAdminOnly = (req, res, next) => {
  if (req.user.role !== "superadmin") {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

// ================= VIEW ALL TENANTS =================
router.get(
  "/tenants",
  protect,
  superAdminOnly,
  async (req, res) => {
    const tenants = await Tenant.find().populate("plan");
    res.json(tenants);
  }
);

// ================= UPGRADE TENANT PLAN =================
router.patch(
  "/tenants/:id/plan",
  protect,
  superAdminOnly,
  async (req, res) => {
    const { planId } = req.body;

    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { plan: planId },
      { new: true }
    );

    res.json(tenant);
  }
);

// ================= SUSPEND TENANT =================
router.patch(
  "/tenants/:id/suspend",
  protect,
  superAdminOnly,
  async (req, res) => {
    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { subscriptionStatus: "suspended" },
      { new: true }
    );

    res.json(tenant);
  }
);
router.get("/metrics", protect, superAdminOnly, async (req, res) => {

  const activeTenants = await Tenant.countDocuments({
    subscriptionStatus: "active"
  });

  const suspendedTenants = await Tenant.countDocuments({
    subscriptionStatus: "suspended"
  });

  res.json({
    activeTenants,
    suspendedTenants
  });
});

// revenue and MRR
router.get("/revenue", protect, superAdminOnly, getRevenueMetrics);

// distribution by plan
router.get("/plan-distribution", protect, superAdminOnly, async (req, res) => {
  const tenants = await Tenant.find().populate("plan");
  const distribution = {};
  tenants.forEach(t => {
    const name = t.plan ? t.plan.name : "Unknown";
    distribution[name] = (distribution[name] || 0) + 1;
  });
  res.json(distribution);
});

module.exports = router;