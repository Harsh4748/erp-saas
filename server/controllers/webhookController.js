const Tenant = require("../models/Tenant");
const Plan = require("../models/Plan");
const { sendEmail } = require("../utils/email");
const crypto = require("crypto");

const parseWebhookBody = (req) => {
  if (Buffer.isBuffer(req.body)) {
    return {
      rawBody: req.body.toString("utf8"),
      body: JSON.parse(req.body.toString("utf8"))
    };
  }

  return {
    rawBody: JSON.stringify(req.body),
    body: req.body
  };
};

const verifyWebhookSignature = (req, rawBody) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return true;
  }

  const signature = req.headers["x-razorpay-signature"];
  if (!signature) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);

  return expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
};

exports.handleWebhook = async (req, res) => {
  try {
    const { rawBody, body } = parseWebhookBody(req);
    if (!verifyWebhookSignature(req, rawBody)) {
      return res.status(400).json({ message: "Invalid webhook signature" });
    }

    const event = body.event;
    const payload = body.payload;

    // 🔥 Subscription Activated
    if (event === "subscription.activated") {
      const subscription = payload.subscription.entity;
      const tenant = await Tenant.findOne({ razorpaySubscriptionId: subscription.id });
      if (tenant) {
        tenant.subscriptionStatus = "active";
        tenant.isTrialActive = false;
        await tenant.save();
      }
    }

    // 🔥 Subscription Charged (Recurring Payment)
    if (event === "subscription.charged") {
      const payment = payload.payment.entity;
      const subscription = payload.subscription.entity;
      
      const tenant = await Tenant.findOne({ razorpaySubscriptionId: subscription.id }).populate("plan");
      if (tenant) {
        const Payment = require("../models/Payment");
        const newPayment = await Payment.create({
          tenant: tenant._id,
          plan: tenant.plan._id,
          amount: payment.amount,
          razorpayOrderId: payment.order_id,
          razorpayPaymentId: payment.id,
          razorpaySignature: "WEBHOOK_VERIFIED",
          status: "captured"
        });
        newPayment.invoiceUrl = `/api/tenant-info/payments/${newPayment._id}/invoice`;
        await newPayment.save();

        // Update period end
        if (subscription.current_end) {
          tenant.currentPeriodEnd = new Date(subscription.current_end * 1000);
          await tenant.save();
        }

        console.log(`Payment recorded for tenant ${tenant.companyName}`);
      }
    }

    // 🔥 Subscription Cancelled
    if (event === "subscription.cancelled") {
      const subscription = payload.subscription.entity;
      const tenant = await Tenant.findOne({ razorpaySubscriptionId: subscription.id });
      if (tenant) {
        tenant.subscriptionStatus = "cancelled";
        await tenant.save();
      }
    }

    // 🔥 Payment Failed
    if (event === "payment.failed") {
      const payment = payload.payment ? payload.payment.entity : null;
      const subscriptionId = payment ? (payment.subscription_id || payment.order_id) : null;

      if (subscriptionId) {
        const tenant = await Tenant.findOne({
          razorpaySubscriptionId: subscriptionId
        });

        if (tenant) {
          const freePlan = await Plan.findOne({ name: "Free" });
          if (freePlan) tenant.plan = freePlan._id;
          tenant.subscriptionStatus = "suspended";
          tenant.isTrialActive = false;
          await tenant.save();

          console.log("Tenant downgraded due to failed payment");

          if (tenant.billingEmail) {
            try {
              await sendEmail({
                to: tenant.billingEmail,
                subject: "Payment Failed - Account Suspended",
                text: `Your recent payment failed and your account has been suspended. Please update your payment details.`
              });
            } catch (err) {
              console.error("Failed to send failure email", err);
            }
          }
        }
      }
    }

    res.status(200).json({ status: "Webhook processed" });

  } catch (error) {
    console.error("WEBHOOK ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};
