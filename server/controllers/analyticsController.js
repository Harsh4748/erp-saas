const ModuleData = require("../models/ModuleData");
const Tenant = require("../models/Tenant");

exports.getStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const tenant = await Tenant.findById(req.tenantId).populate("plan");

    if (!tenant || !tenant.plan) {
      return res.status(400).json({ message: "Plan not configured properly" });
    }

    if (!tenant.plan.analyticsAccess) {
      return res.status(403).json({ message: "Analytics not available in your plan." });
    }

    // Base query
    const query = { tenantId: req.tenantId };
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Get counts for each status
    const [draft, review, approved, rejected] = await Promise.all([
      ModuleData.countDocuments({ ...query, status: "draft" }),
      ModuleData.countDocuments({ ...query, status: "review" }),
      ModuleData.countDocuments({ ...query, status: "approved" }),
      ModuleData.countDocuments({ ...query, status: "rejected" })
    ]);

    const totalRecords = await ModuleData.countDocuments(query);
    const recentRecords = await ModuleData.find(query)
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({
      totalRecords,
      draft,
      review,
      approved,
      rejected,
      recentRecords
    });

  } catch (error) {
    console.error("GET ANALYTICS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};