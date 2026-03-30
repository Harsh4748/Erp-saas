const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

// ✅ FIRST: CORS
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// ✅ SECOND: JSON parser
app.use(express.json());

// ✅ THIRD: Security
app.use(helmet());

// ✅ FOURTH: Rate limiter
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 10000,
// });
// app.use(limiter);

// ✅ ROUTES AFTER ALL MIDDLEWARE
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/modules", require("./routes/moduleRoutes"));
app.use("/api/module-data", require("./routes/moduleDataRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));
app.use("/api/templates", require("./routes/templateRoutes"));
app.use("/api/activity", require("./routes/activityRoutes"));
app.use("/api/audit", require("./routes/auditRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/plans", require("./routes/planRoutes"));
app.use("/api/superadmin", require("./routes/superAdminRoutes"));
app.use("/api/razorpay", require("./routes/razorpayRoutes"));
app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
app.use("/api/tenant-info", require("./routes/tenantRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.get("/", (req, res) => {
  res.send("API Running 🚀");
});
app.use("/api/webhook", require("./routes/webhookRoutes"));

module.exports = app;