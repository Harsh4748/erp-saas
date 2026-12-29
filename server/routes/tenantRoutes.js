const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const Tenant = require("../models/Tenant");
const Payment = require("../models/Payment");

// general tenant info
router.get("/", protect, async (req, res) => {
  const tenant = await Tenant.findById(req.tenantId).populate("plan");
  res.json(tenant);
});

// billing overview used by BillingPage
router.get("/billing", protect, async (req, res) => {
  const tenant = await Tenant.findById(req.tenantId).populate("plan");

  if (!tenant) { return res.status(404).json({ message: "Tenant not found" }); }
  res.json({
    companyName: tenant.companyName,
    plan: tenant.plan?.name || "Free",
    subscriptionStatus: tenant.subscriptionStatus,
    trialEndsAt: tenant.trialEndsAt,
    isTrialActive: tenant.isTrialActive
  });
});

// payment history list
router.get("/payments", protect, async (req, res) => {
  const payments = await Payment.find({ tenant: req.tenantId })
    .sort({ createdAt: -1 })
    .populate("plan");

  res.json(payments);
});

// invoice download - proxies to payment controller
router.get(
  "/payments/:id/invoice",
  protect,
  async (req, res) => {
    // ensure tenant owns this payment
    const payment = await Payment.findById(req.params.id);
    if (!payment || payment.tenant.toString() !== String(req.tenantId)) {
      return res.status(403).json({ message: "Access denied" });
    }
    // forward to controller
    const { generateInvoice } = require("../controllers/paymentController");
    return generateInvoice(req, res);
  }
);

module.exports = router;
