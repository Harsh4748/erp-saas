const Module = require("../models/Module");
const ModuleData = require("../models/ModuleData");

/**
 * Workflow Validation Middleware
 * Validates workflow stage transitions based on module configuration
 */

const validateWorkflowTransition = async (req, res, next) => {
  try {
    const { moduleId, status } = req.body;
    const recordId = req.params.id;

    if (!moduleId && !recordId) {
      return next(); // Skip workflow validation
    }

    // Get module configuration
    let module;
    if (moduleId) {
      module = await Module.findById(moduleId);
    } else if (recordId) {
      // If no moduleId in body, try to get it from the record
      const record = await ModuleData.findById(recordId);
      if (record) {
        req.body.moduleId = record.moduleId;
        module = await Module.findById(record.moduleId);
      }
    }

    // If no module or workflow not enabled, skip validation
    if (!module || !module.workflowEnabled) {
      return next();
    }

    // Get current record status
    let currentStatus = "draft";
    if (recordId && !req.body.status) {
      const existingRecord = await ModuleData.findById(recordId);
      if (existingRecord) {
        currentStatus = existingRecord.status || "draft";
      }
    } else if (req.body.status) {
      currentStatus = req.body.status;
    }

    // Get workflow stages from module
    const workflowStages = module.workflowStages || [];
    
    // If no custom stages defined, use default workflow
    if (workflowStages.length === 0) {
      const defaultWorkflow = {
        draft: ["review"],
        review: ["approved", "rejected"],
        approved: [],
        rejected: []
      };
      
      const allowedTransitions = defaultWorkflow[currentStatus] || [];
      
      if (!allowedTransitions.includes(status)) {
        return res.status(400).json({
          message: `Invalid status transition from '${currentStatus}' to '${status}'. Allowed: ${allowedTransitions.join(", ") || "none"}`
        });
      }
      
      return next();
    }

    // Custom workflow stages validation
    const currentStage = workflowStages.find(s => s.name === currentStatus);
    if (!currentStage) {
      return next(); // Stage not found, allow transition
    }

    // Check if target status exists in allowed transitions
    const allowedStageNames = currentStage.transitions || [];
    const targetStage = workflowStages.find(s => s.name === status);

    if (!targetStage) {
      return res.status(400).json({
        message: `Invalid workflow stage: '${status}'`
      });
    }

    if (!allowedStageNames.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition from '${currentStatus}' to '${status}'. Allowed transitions: ${allowedStageNames.join(", ") || "none"}`
      });
    }

    // Check role permissions for certain transitions
    if (["approved", "rejected"].includes(status)) {
      if (!["admin", "superadmin"].includes(req.user.role)) {
        return res.status(403).json({
          message: "Only admins can approve or reject records"
        });
      }
    }

    next();
  } catch (error) {
    console.error("Workflow validation error:", error);
    res.status(500).json({ message: "Workflow validation failed" });
  }
};

/**
 * Check if user can perform action on module data based on workflow state
 */
const checkWorkflowActionPermission = (action) => {
  return async (req, res, next) => {
    try {
      const { id: recordId } = req.params;
      
      if (!recordId) {
        return next();
      }

      const record = await ModuleData.findById(recordId).populate("moduleId");
      
      if (!record || !record.moduleId) {
        return next();
      }

      const module = record.moduleId;
      const currentStatus = record.status || "draft";
      const userRole = req.user.role;

      // Admin and superadmin can do anything
      if (["admin", "superadmin"].includes(userRole)) {
        return next();
      }

      // Define action restrictions based on status
      const statusRestrictions = {
        draft: {
          edit: ["admin", "employee"],
          delete: ["admin"],
          submit: ["admin", "employee"]
        },
        review: {
          edit: ["admin"],
          delete: ["admin"],
          approve: ["admin"],
          reject: ["admin"]
        },
        approved: {
          edit: ["admin"],
          delete: ["admin"],
          reopen: ["admin"]
        },
        rejected: {
          edit: ["admin", "employee"],
          delete: ["admin"],
          resubmit: ["admin", "employee"]
        }
      };

      const allowedRoles = statusRestrictions[currentStatus]?.[action] || [];

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          message: `You don't have permission to ${action} records in '${currentStatus}' status`
        });
      }

      next();
    } catch (error) {
      console.error("Workflow action permission error:", error);
      res.status(500).json({ message: "Permission check failed" });
    }
  };
};

/**
 * Validate workflow automation rules
 */
// Execute workflow automation actions immediately (after status update)
const executeWorkflowAutomation = async (req, res, next) => {
  try {
    const { moduleId, status } = req.body;
    const recordId = req.params.id;

    if (!moduleId || !recordId) {
      return next();
    }

    const module = await Module.findById(moduleId);
    if (!module || !module.workflowEnabled) {
      return next();
    }

    // automationRules logic
    const automationRules = module.automationRules || [];
    if (!Array.isArray(automationRules) || automationRules.length === 0) {
      return next();
    }

    // Trigger could be 'status_change' or specific status name.
    // Based on previous code, it seems 'trigger' field in rule matches target status.
    const matchingRules = automationRules.filter(rule => 
      rule && rule.enabled && (rule.trigger === status || rule.trigger === "status_change")
    );

    if (matchingRules.length === 0) {
      return next();
    }
    const moduleData = await ModuleData.findById(recordId);
    if (!moduleData) return next();

    const Activity = require("../models/Activity");
    const { sendNotification } = require("../utils/notifications");
    const { sendEmail } = require("../utils/email");

    for (const matchingRule of matchingRules) {
      const actions = matchingRule.actions || [];
      for (const action of actions) {
        if (!action || !action.type) continue;

        if (action.type === "assign" && action.assignedToUserId) {
          moduleData.assignedTo = action.assignedToUserId;
          const io = req.app.get("io");
          await sendNotification(io, {
            tenantId: moduleData.tenantId,
            user: action.assignedToUserId,
            action: `New Task Assigned`,
            message: `A new record has been assigned to you in ${module.name}.`,
            link: `/modules/${module._id}/${moduleData._id}`,
            priority: moduleData.priority || "medium"
          });
        }

        if (action.type === "setPriority" && action.priority) {
          moduleData.priority = action.priority;
        }

        if (action.type === "notifyActivity") {
          const io = req.app.get("io");
          await sendNotification(io, {
            tenantId: moduleData.tenantId,
            user: req.user._id,
            action: action.description || `Workflow Automation`,
            message: `Automated action for ${status} status in ${module.name}`,
            link: `/modules/${module._id}/${moduleData._id}`
          });
        }

        if (action.type === "sendEmail") {
          let recipientEmail;
          if (action.assignedToUserId) {
            const user = await User.findById(action.assignedToUserId);
            recipientEmail = user?.email;
          }

          if (recipientEmail && action.subject && (action.body || action.html)) {
            try {
              await sendEmail({
                to: recipientEmail,
                subject: action.subject,
                text: action.body,
                html: action.html
              });
            } catch (err) {
              console.error("Workflow Email Failed:", err);
            }
          }
        }
      }
    }

    await moduleData.save();
    next();
  } catch (error) {
    console.error("Workflow automation error:", error);
    next();
  }
};

module.exports = {
  validateWorkflowTransition,
  checkWorkflowActionPermission,
  executeWorkflowAutomation
};

