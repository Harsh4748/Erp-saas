const express = require("express");
const router = express.Router();
const subscriptionController = require("../controllers/subscriptionController");
const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

// All routes require authentication and tenant context
router.use(protect);
router.use(tenantMiddleware);

// Subscription management
router.post("/", subscriptionController.createSubscription);
router.get("/", subscriptionController.getSubscription);
router.delete("/cancel", subscriptionController.cancelSubscription);
router.post("/pause", subscriptionController.pauseSubscription);
router.post("/resume", subscriptionController.resumeSubscription);

// Webhook handler (no auth required - verified by Razorpay signature)
router.post("/webhook", subscriptionController.handleSubscriptionWebhook);

// Get available subscription plans
router.get("/plans", subscriptionController.getPlans);

module.exports = router;

