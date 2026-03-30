const Tenant = require("../models/Tenant");
const Plan = require("../models/Plan");
const User = require("../models/User");
const Activity = require("../models/Activity");
const razorpay = require("../config/razorpay");

exports.createSubscription = async (req, res) => {
  try {
    const { planId } = req.body;
    const tenantId = req.tenantId;

    const tenant = await Tenant.findById(tenantId).populate("plan");
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }

    const newPlan = await Plan.findById(planId);
    if (!newPlan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    const adminUser = await User.findOne({ tenantId, role: "admin" });
    if (!adminUser) {
      return res.status(404).json({ message: "Admin user not found" });
    }

    let razorpayCustomerId = tenant.razorpayCustomerId;
    
    if (!razorpayCustomerId) {
      const customer = await razorpay.customers.create({
        name: tenant.companyName,
        email: adminUser.email,
        tenantId: tenant._id.toString()
      });
      razorpayCustomerId = customer.id;
      tenant.razorpayCustomerId = razorpayCustomerId;
    }

    const subscription = await razorpay.subscriptions.create({
      customer_id: razorpayCustomerId,
      plan_id: newPlan.razorpayPlanId,
      billing_cycle: "monthly",
      notification_by: "email",
      notify_received: true,
      auto_collect: true,
      start_at: Math.floor(Date.now() / 1000),
      quantity: 1,
      total_count: 12
    });

    tenant.razorpaySubscriptionId = subscription.id;
    tenant.plan = newPlan._id;
    
    if (!tenant.isTrialActive || !tenant.trialEndsAt) {
      tenant.subscriptionStatus = "active";
      tenant.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
    
    await tenant.save();

    await Activity.create({
      tenantId,
      action: "Subscribed to " + newPlan.name + " plan",
      user: req.user.role
    });

    res.status(201).json({
      subscriptionId: subscription.id,
      status: subscription.status,
      plan: newPlan
    });

  } catch (error) {
    console.error("Create subscription error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getSubscription = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.tenantId).populate("plan");
    
    if (!tenant.razorpaySubscriptionId) {
      return res.status(404).json({ message: "No active subscription" });
    }

    const subscription = await razorpay.subscriptions.fetch(tenant.razorpaySubscriptionId);

    res.json({
      subscriptionId: subscription.id,
      status: subscription.status,
      plan: tenant.plan,
      currentPeriodEnd: tenant.currentPeriodEnd,
      billingInfo: {
        amount: subscription.billing_amount,
        currency: subscription.currency,
        cyclesCompleted: subscription.cycles_completed,
        cyclesTotal: subscription.total_count
      }
    });

  } catch (error) {
    console.error("Get subscription error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.tenantId);
    
    if (!tenant.razorpaySubscriptionId) {
      return res.status(404).json({ message: "No active subscription" });
    }

    const subscription = await razorpay.subscriptions.cancel(
      tenant.razorpaySubscriptionId,
      { cancel_at_cycle_end: true }
    );

    await Activity.create({
      tenantId: req.tenantId,
      action: "Subscription cancelled",
      user: req.user.role
    });

    res.json({
      message: "Subscription will be cancelled at period end",
      status: subscription.status,
      cancelledAt: subscription.cancel_at
    });

  } catch (error) {
    console.error("Cancel subscription error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.pauseSubscription = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.tenantId);
    
    if (!tenant.razorpaySubscriptionId) {
      return res.status(404).json({ message: "No active subscription" });
    }

    const subscription = await razorpay.subscriptions.pause(
      tenant.razorpaySubscriptionId,
      { pause_at: "now" }
    );

    await Activity.create({
      tenantId: req.tenantId,
      action: "Subscription paused",
      user: req.user.role
    });

    res.json({
      message: "Subscription paused",
      status: subscription.status
    });

  } catch (error) {
    console.error("Pause subscription error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.resumeSubscription = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.tenantId);
    
    if (!tenant.razorpaySubscriptionId) {
      return res.status(404).json({ message: "No active subscription" });
    }

    const subscription = await razorpay.subscriptions.resume(tenant.razorpaySubscriptionId);

    await Activity.create({
      tenantId: req.tenantId,
      action: "Subscription resumed",
      user: req.user.role
    });

    res.json({
      message: "Subscription resumed",
      status: subscription.status
    });

  } catch (error) {
    console.error("Resume subscription error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.handleSubscriptionWebhook = async (req, res) => {
  try {
    const event = req.body;
    const subscription = event.payload && event.payload.subscription;
    const subscriptionId = subscription && subscription.attributes && subscription.attributes.id;

    if (!subscriptionId) {
      return res.status(400).json({ message: "Invalid webhook payload" });
    }

    const tenant = await Tenant.findOne({ razorpaySubscriptionId: subscriptionId });

    if (!tenant) {
      return res.status(200).json({ message: "Tenant not found" });
    }

    var eventName = event.event;
    
    if (eventName === "subscription.activated") {
      tenant.subscriptionStatus = "active";
      tenant.isTrialActive = false;
      tenant.currentPeriodEnd = new Date(subscription.attributes.current_end * 1000);
      await tenant.save();
      
      await Activity.create({
        tenantId: tenant._id,
        action: "Subscription activated",
        user: "system"
      });
    } else if (eventName === "subscription.cancelled") {
      tenant.subscriptionStatus = "cancelled";
      await tenant.save();
      
      await Activity.create({
        tenantId: tenant._id,
        action: "Subscription cancelled by provider",
        user: "system"
      });
    } else if (eventName === "subscription.paused") {
      tenant.subscriptionStatus = "suspended";
      await tenant.save();
    } else if (eventName === "subscription.resumed") {
      tenant.subscriptionStatus = "active";
      await tenant.save();
    } else if (eventName === "subscription.charged") {
      tenant.currentPeriodEnd = new Date(subscription.attributes.current_end * 1000);
      await tenant.save();
      
      await Activity.create({
        tenantId: tenant._id,
        action: "Monthly payment received",
        user: "system"
      });
    } else if (eventName === "subscription.payment_failed") {
      await Activity.create({
        tenantId: tenant._id,
        action: "Payment failed - action required",
        user: "system"
      });
    } else {
      console.log("Unhandled subscription event:", eventName);
    }

    res.status(200).json({ received: true });

  } catch (error) {
    console.error("Subscription webhook error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ 
      isActive: true,
      razorpayPlanId: { $exists: true, $ne: null }
    }).select("name description price features razorpayPlanId");

    res.json(plans);
  } catch (error) {
    console.error("Get plans error:", error);
    res.status(500).json({ message: error.message });
  }
};
