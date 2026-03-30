const express = require("express");
const router = express.Router();
const Activity = require("../models/Activity");
const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

// Get latest 5 notifications
router.get("/", protect, tenantMiddleware, async (req, res) => {
  try {
    const activities = await Activity.find({
      tenantId: req.tenantId
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark as read
router.patch("/:id", protect, tenantMiddleware, async (req, res) => {
  try {
    await Activity.findByIdAndUpdate(req.params.id, {
      isRead: true
    });

    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;