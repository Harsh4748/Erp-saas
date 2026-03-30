const Razorpay = require("razorpay");
const crypto = require("crypto");
const Tenant = require("../models/Tenant");
const Plan = require("../models/Plan");
const Payment = require("../models/Payment");
const { sendEmail } = require("../utils/email");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ================= CREATE ORDER =================
exports.createOrder = async (req, res) => {
  try {
    const { planName } = req.body;

    const prices = {
      Pro: 2000,          // ₹20.00
      Enterprise: 5000    // ₹50.00
    };

    const options = {
      amount: prices[planName],
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);

    res.json({
      order,
      key: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= VERIFY PAYMENT =================
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planName
    } = req.body;

    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    // ✅ Update Tenant Plan
    const plan = await Plan.findOne({ name: planName });

    const tenant = await Tenant.findByIdAndUpdate(req.tenantId, {
      plan: plan._id,
      isTrialActive: false,
      subscriptionStatus: "active",
      razorpaySubscriptionId: razorpay_order_id
    }, { new: true });


    // 📘 Record payment history
    const prices = {
      Pro: 2000,
      Enterprise: 5000
    };
    const amountPaid = prices[planName] || 0;

    const paymentRecord = await Payment.create({
      tenant: req.tenantId,
      plan: plan._id,
      amount: amountPaid,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature
    });

    // attach invoice URL back to payment
    paymentRecord.invoiceUrl = `/api/tenant-info/payments/${paymentRecord._id}/invoice`;
    await paymentRecord.save();

    // 📧 send confirmation email
    try {
      const { sendEmail } = require("../utils/email");
      if (tenant.billingEmail) {
        await sendEmail({
          to: tenant.billingEmail,
          subject: "Payment Successful",
          text: `Dear ${tenant.companyName},\n\nYour payment of ₹${amountPaid/100} for the ${planName} plan has been received.\n\nYou can download your invoice here: ${paymentRecord.invoiceUrl}`
        });
      }
    } catch (e) {
      console.error("Email send failed", e);
    }

    res.json({ message: "Payment successful & Plan upgraded" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================ SUBSCRIPTION SUPPORT (stub) =================
exports.createSubscription = async (req, res) => {
  try {
    const { planName } = req.body;
    const planMap = {
      Pro: process.env.RAZORPAY_PLAN_PRO_ID,
      Enterprise: process.env.RAZORPAY_PLAN_ENT_ID
    };
    const planId = planMap[planName];
    if (!planId) {
      return res.status(400).json({ message: "Plan not configured for subscription" });
    }
    // create subscription object; real payment flow requires customer & card details
    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 12 // annual
    });
    res.json(subscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};