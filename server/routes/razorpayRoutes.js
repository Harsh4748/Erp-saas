const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  createOrder,
  verifyPayment,
  createSubscription
} = require("../controllers/razorpayController");

router.post("/create-order", protect, createOrder);
router.post("/verify-payment", protect, verifyPayment);
router.post("/create-subscription", protect, createSubscription);

module.exports = router;