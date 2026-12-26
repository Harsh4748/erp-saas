const express = require("express");
const router = express.Router();
const Activity = require("../models/Activity");

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

router.get("/", protect, tenantMiddleware, async (req, res) => {
  try {
    const activities = await Activity.find({ tenantId: req.tenantId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



module.exports = router;

