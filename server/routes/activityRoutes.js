const express = require("express");
const router = express.Router();
const Activity = require("../models/Activity");
const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

// Get latest 25 notifications
router.get("/", protect, tenantMiddleware, async (req, res) => {
  try {
    const activities = await Activity.find({
      tenantId: req.tenantId
    })
      .sort({ createdAt: -1 })
      .limit(25);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark all notifications as read
router.patch("/read-all", protect, tenantMiddleware, async (req, res) => {
  try {
    await Activity.updateMany(
      { tenantId: req.tenantId, isRead: false },
      { isRead: true }
    );

    res.json({ message: "All marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark as read (tenant-scoped)
router.patch("/:id", protect, tenantMiddleware, async (req, res) => {
  try {
    const updated = await Activity.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { isRead: true },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Activity not found" });
    }

    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;