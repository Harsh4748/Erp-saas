const Tenant = require("../models/Tenant");
const Module = require("../models/Module");

// Create
exports.createModule = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.tenantId).populate("plan");

    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }

    // ✅ Count existing modules
    const moduleCount = await Module.countDocuments({
      tenantId: req.tenantId
    });

    // ✅ Check plan limit
    if (moduleCount >= tenant.plan.maxModules) {
      return res.status(403).json({
        message: "Module limit reached. Upgrade your plan."
      });
    }

    const { 
      name, 
      description, 
      icon, 
      fields, 
      workflowEnabled, 
      workflowStages, 
      settings,
      defaultPermissions 
    } = req.body;

    const newModule = await Module.create({
      tenantId: req.tenantId,
      name,
      description: description || "",
      icon: icon || "📦",
      fields: fields || [],
      workflowEnabled: workflowEnabled || false,
      workflowStages: workflowStages || [],
      settings: settings || {
        allowAttachments: true,
        maxAttachments: 5,
        requireApproval: false,
        enableComments: true,
        enableAuditLog: true
      },
      defaultPermissions: defaultPermissions || {
        canCreate: true,
        canRead: true,
        canUpdate: true,
        canDelete: false,
        canApprove: false
      }
    });

    res.status(201).json(newModule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all modules
exports.getModules = async (req, res) => {
  try {
    const modules = await Module.find({
      tenantId: req.tenantId,
      isActive: true
    }).sort({ createdAt: -1 });

    res.json(modules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single module
exports.getModuleById = async (req, res) => {
  try {
    const module = await Module.findOne({
      _id: req.params.id,
      tenantId: req.tenantId
    });

    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    res.json(module);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update module
exports.updateModule = async (req, res) => {
  try {
    const { 
      name, 
      description, 
      icon, 
      fields, 
      workflowEnabled, 
      workflowStages, 
      settings,
      defaultPermissions,
      isActive 
    } = req.body;

    const module = await Module.findOne({
      _id: req.params.id,
      tenantId: req.tenantId
    });

    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    // Update fields
    if (name) module.name = name;
    if (description !== undefined) module.description = description;
    if (icon) module.icon = icon;
    if (fields) module.fields = fields;
    if (workflowEnabled !== undefined) module.workflowEnabled = workflowEnabled;
    if (workflowStages) module.workflowStages = workflowStages;
    if (settings) module.settings = settings;
    if (defaultPermissions) module.defaultPermissions = defaultPermissions;
    if (isActive !== undefined) module.isActive = isActive;

    await module.save();

    res.json(module);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete module
exports.deleteModule = async (req, res) => {
  try {
    const module = await Module.findOne({
      _id: req.params.id,
      tenantId: req.tenantId
    });

    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    // Soft delete - just mark as inactive
    module.isActive = false;
    await module.save();

    res.json({ message: "Module deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
