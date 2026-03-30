import Tenant from "../models/Tenant.js";

export const checkTenantStatus = async (req, res, next) => {
  try {
    const tenantId = req.user.tenantId; // auth middleware se aa raha hai

    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }

    if (tenant.subscriptionStatus === "suspended") {
      return res.status(403).json({
        message: "Your subscription is suspended. Please renew."
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};