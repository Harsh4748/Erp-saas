const Tenant = require("../models/Tenant");

exports.getRevenueMetrics = async (req, res) => {

  const activeTenants = await Tenant.countDocuments({ subscriptionStatus: "active" });
  const suspendedTenants = await Tenant.countDocuments({ subscriptionStatus: "suspended" });

  // overall user count across tenants
  const User = require("../models/User");
  const totalUsers = await User.countDocuments();

  const paidTenants = await Tenant.find({
    subscriptionStatus: "active"
  }).populate("plan");

  let mrr = 0;

  paidTenants.forEach(t => {
    if (t.plan.name === "Pro") mrr += 499;
    if (t.plan.name === "Enterprise") mrr += 999;
  });

  res.json({
    activeTenants,
    suspendedTenants,
    totalPaidTenants: paidTenants.length,
    mrr,
    totalUsers
  });
};

exports.getPlanDistribution = async (req, res) => {
  const tenants = await Tenant.find().populate("plan");
  const distribution = {};
  tenants.forEach(t => {
    const name = t.plan ? t.plan.name : "Unknown";
    distribution[name] = (distribution[name] || 0) + 1;
  });
  res.json(distribution);
};