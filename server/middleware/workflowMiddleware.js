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
const executeWorkflowAutomation = async (req, res, next) => {
  try {
    const { moduleId, status } = req.body;
    const recordId = req.params.id;

    if (!moduleId || !recordId) {
      return next();
    }

    const module = await Module.findById(moduleId);
    
    if (!module || !module.workflowEnabled || !module.automationRules) {
      return next();
    }

    const automationRules = module.automationRules;
    
    // Find matching automation rule
    const matchingRule = automationRules.find(rule => 
      rule.trigger === status && rule.enabled
    );

    if (matchingRule && matchingRule.actions) {
      // Store automation actions to be executed after main operation
      req.automationActions = matchingRule.actions;
    }

    next();
  } catch (error) {
    console.error("Workflow automation error:", error);
    next(); // Continue anyway
  }
};

module.exports = {
  validateWorkflowTransition,
  checkWorkflowActionPermission,
  executeWorkflowAutomation
};
