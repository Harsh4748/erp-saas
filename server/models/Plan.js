const mongoose = require("mongoose");

const planSchema = new mongoose.Schema({
  name: String,
  price: Number,       // amount in smallest currency unit (e.g., paise)
  description: String,
  features: [String],
  maxUsers: Number,
  maxModules: Number,
  maxRecords: Number,
  analyticsAccess: Boolean,
  razorpayPlanId: String,
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model("Plan", planSchema);
