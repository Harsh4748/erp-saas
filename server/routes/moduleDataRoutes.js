const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const moduleDataController = require("../controllers/moduleDataController");

const checkPermission = require("../middleware/permissionMiddleware");

// Apply auth and tenant middleware to all routes
router.use(protect);
router.use(tenantMiddleware);

// Statistics (must be declared before /:moduleId/:id)
router.get("/:moduleId/stats", checkPermission("read"), moduleDataController.getStatistics);

// Bulk operations (must be declared before /:moduleId/:id)
router.post("/:moduleId/bulk", (req, res, next) => {
    const action = req.body.action === "delete" ? "delete" : "update";
    return checkPermission(action)(req, res, next);
}, moduleDataController.bulkUpdate);

// CRUD Operations
router.post("/:moduleId", checkPermission("create"), moduleDataController.createData);
router.get("/:moduleId", checkPermission("read"), moduleDataController.getAllData);
router.get("/:moduleId/:id", checkPermission("read"), moduleDataController.getDataById);
router.put("/:moduleId/:id", checkPermission("update"), moduleDataController.updateData);
router.delete("/:moduleId/:id", checkPermission("delete"), moduleDataController.deleteData);

// Comments
router.post("/:moduleId/:id/comments", checkPermission("update"), moduleDataController.addComment);

// Approval workflow
router.post("/:moduleId/:id/approve", checkPermission("approve"), moduleDataController.approveData);

module.exports = router;

