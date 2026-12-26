const Role = require("../models/Role");

const checkPermission = (action) => {
  return async (req, res, next) => {
    try {
      const moduleId = req.body.moduleId || req.params.moduleId || req.query.moduleId;

      if (!moduleId) {
        // If no moduleId provided, skip module-specific check
        // (might be a global action, handle separately if needed)
        return next();
      }

      // Superadmin shortcut
      if (req.user.role === "superadmin") {
        return next();
      }

      // Admin shortcut - usually has all permissions within tenant
      if (req.user.role === "admin") {
        return next();
      }

      const role = await Role.findOne({
        tenantId: req.tenantId,
        name: req.user.role
      });

      if (!role) {
        return res.status(403).json({ message: "Role not found" });
      }

      const permission = role.permissions.find(
        perm => perm.moduleId && perm.moduleId.toString() === moduleId.toString()
      );

      if (!permission || !permission.actions.includes(action)) {
        return res.status(403).json({ message: `Access denied: You don't have '${action}' permission for this module` });
      }

      next();

    } catch (error) {
      console.error("Permission Check Error:", error);
      res.status(500).json({ message: error.message });
    }
  };
};

module.exports = checkPermission;