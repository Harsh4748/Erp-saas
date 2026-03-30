const Tenant = require("../models/Tenant");

module.exports = async (req, res, next) => {
  const tenant = await Tenant.findById(req.tenantId).populate("plan");

  if (!tenant) {
    return res.status(404).json({ message: "Tenant not found" });
  }

  req.plan = tenant.plan;
  next();
};