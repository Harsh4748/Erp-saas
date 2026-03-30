const ModuleData = require("../models/ModuleData");
const Tenant = require("../models/Tenant");

exports.getStats = async (req, res) => {
  try {
    console.log("REQ TENANT ID:", req.tenantId);

    const tenant = await Tenant.findById(req.tenantId).populate("plan");

    console.log("TENANT DATA:", tenant);

    if (!tenant || !tenant.plan) {
      return res.status(400).json({
        message: "Plan not configured properly"
      });
    }

    if (!tenant.plan.analyticsAccess) {
      return res.status(403).json({
        message: "Analytics not available in your plan."
      });
    }

    const totalRecords = await ModuleData.countDocuments({
      tenantId: req.tenantId
    });

    const recentRecords = await ModuleData.find({
      tenantId: req.tenantId
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalRecords,
      recentRecords
    });

  } catch (error) {
    console.error("GET ANALYTICS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};