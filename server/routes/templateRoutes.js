const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const templateController = require("../controllers/templateController");

// Public routes (can browse, must be logged in to install)
router.get("/", protect, tenantMiddleware, templateController.getTemplates);
router.get("/categories", protect, tenantMiddleware, templateController.getCategories);
router.get("/:id", protect, tenantMiddleware, templateController.getTemplateById);

// Protected routes (create, update, delete own templates)
router.post("/", protect, tenantMiddleware, templateController.createTemplate);
router.put("/:id", protect, templateController.updateTemplate);
router.delete("/:id", protect, templateController.deleteTemplate);

// Template operations
router.post("/:id/install", protect, tenantMiddleware, templateController.installTemplate);
router.post("/export/:id", protect, tenantMiddleware, templateController.exportModuleAsTemplate);

module.exports = router;

