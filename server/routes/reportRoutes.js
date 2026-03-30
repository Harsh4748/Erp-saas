const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const reportController = require("../controllers/reportController");

// Apply auth and tenant middleware
router.use(protect);
router.use(tenantMiddleware);

// Generate report
router.post("/generate", reportController.generateReport);

// Get module analytics
router.get("/analytics/:moduleId", reportController.getModuleAnalytics);

// Export data
router.post("/export", reportController.exportData);

module.exports = router;

