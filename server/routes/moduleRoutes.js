const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const moduleController = require("../controllers/moduleController");

// Create module
router.post(
  "/",
  protect,
  tenantMiddleware,
  moduleController.createModule
);

// Get all modules
router.get(
  "/",
  protect,
  tenantMiddleware,
  moduleController.getModules
);

// Get single module
router.get(
  "/:id",
  protect,
  tenantMiddleware,
  moduleController.getModuleById
);

// Update module
router.put(
  "/:id",
  protect,
  tenantMiddleware,
  moduleController.updateModule
);

// Delete module
router.delete(
  "/:id",
  protect,
  tenantMiddleware,
  moduleController.deleteModule
);

module.exports = router;
