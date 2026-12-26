const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Tenant = require("../models/Tenant");

module.exports = async (req, res, next) => {
  try {

    // ✅ ALLOW PREFLIGHT REQUEST
    if (req.method === "OPTIONS") {
      return next();
    }

    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = user;
    req.tenantId = user.tenantId || decoded.tenantId;

    if (req.tenantId) {
      const tenant = await Tenant.findById(req.tenantId);

      if (tenant && tenant.subscriptionStatus === "suspended") {
        return res.status(403).json({
          message: "Your subscription is suspended."
        });
      }
    }

    next();

  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
