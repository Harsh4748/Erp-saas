const express = require("express");
const router = express.Router();
const ModuleData = require("../models/ModuleData");
const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

router.get("/", protect, tenantMiddleware, async (req, res) => {
  const records = await ModuleData.find({ tenantId: req.tenantId });
  res.json(records);
});

module.exports = router;