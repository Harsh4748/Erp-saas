const express = require("express");
const router = express.Router();
const { getStats } = require("../controllers/analyticsController");
const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

router.get("/", protect, tenantMiddleware, getStats);

module.exports = router;