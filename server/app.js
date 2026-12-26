const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { handleWebhook } = require("./controllers/webhookController");
const { handleSubscriptionWebhook } = require("./controllers/subscriptionController");

const app = express();

// ✅ FIRST: CORS (Synced with .env)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// ✅ SECOND: Webhook Handlers (Need raw body)
app.use("/api/webhook", express.raw({ type: "application/json" }), require("./routes/webhookRoutes"));
app.use("/api/subscriptions/webhook", express.raw({ type: "application/json" }), handleSubscriptionWebhook);

// ✅ THIRD: JSON parser for all other routes
app.use(express.json());

// ✅ FOURTH: Security Headers
app.use(helmet());

// ✅ FIFTH: Rate Limiting (Protects against brute force)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: "Too many requests from this IP, please try again after 15 minutes"
});
app.use("/api/", limiter);

// ✅ ROUTES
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

module.exports = app;
