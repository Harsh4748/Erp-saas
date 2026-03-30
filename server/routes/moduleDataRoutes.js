const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const moduleDataController = require("../controllers/moduleDataController");

// Apply auth and tenant middleware to all routes
router.use(protect);
router.use(tenantMiddleware);

// CRUD Operations
router.post("/:moduleId", moduleDataController.createData);
router.get("/:moduleId", moduleDataController.getAllData);
router.get("/:moduleId/:id", moduleDataController.getDataById);
router.put("/:moduleId/:id", moduleDataController.updateData);
router.delete("/:moduleId/:id", moduleDataController.deleteData);

// Comments
router.post("/:moduleId/:id/comments", moduleDataController.addComment);

// Approval workflow
router.post("/:moduleId/:id/approve", moduleDataController.approveData);

// Bulk operations
router.post("/:moduleId/bulk", moduleDataController.bulkUpdate);

// Statistics
router.get("/:moduleId/stats", moduleDataController.getStatistics);

module.exports = router;

