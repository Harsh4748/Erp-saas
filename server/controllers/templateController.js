const ModuleTemplate = require("../models/ModuleTemplate");
const Module = require("../models/Module");

// ================= GET ALL TEMPLATES =================
exports.getTemplates = async (req, res) => {
  try {
    const { 
      category, 
      search, 
      page = 1, 
      limit = 20,
      sortBy = "downloads",
      sortOrder = "desc"
    } = req.query;

    const query = { isActive: true };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } }
      ];
    }

    // Only show public templates or user's own templates
    query.$or = [
      { isPublic: true },
      { createdBy: req.user._id }
    ];

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const [templates, total] = await Promise.all([
      ModuleTemplate.find(query)
        .populate("createdBy", "name")
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      ModuleTemplate.countDocuments(query)
    ]);

    res.json({
      templates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET TEMPLATE BY ID =================
exports.getTemplateById = async (req, res) => {
  try {
    const template = await ModuleTemplate.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CREATE TEMPLATE =================
exports.createTemplate = async (req, res) => {
  try {
    const templateData = {
      ...req.body,
      createdBy: req.user._id,
      isPublic: req.body.isPublic || false
    };

    const template = await ModuleTemplate.create(templateData);
    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE TEMPLATE =================
exports.updateTemplate = async (req, res) => {
  try {
    const template = await ModuleTemplate.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!template) {
      return res.status(404).json({ 
        message: "Template not found or you don't have permission to edit" 
      });
    }

    Object.assign(template, req.body);
    await template.save();

    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE TEMPLATE =================
exports.deleteTemplate = async (req, res) => {
  try {
    const template = await ModuleTemplate.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!template) {
      return res.status(404).json({ 
        message: "Template not found or you don't have permission to delete" 
      });
    }

    await ModuleTemplate.findByIdAndDelete(req.params.id);
    res.json({ message: "Template deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= INSTALL TEMPLATE =================
exports.installTemplate = async (req, res) => {
  try {
    const template = await ModuleTemplate.findById(req.params.id);

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    // Check if tenant already has a module with the same name
    const existingModule = await Module.findOne({
      tenantId: req.tenantId,
      name: template.name
    });

    if (existingModule) {
      return res.status(400).json({ 
        message: "A module with this name already exists. Please rename or delete it first." 
      });
    }

    // Create module from template
    const moduleData = {
      tenantId: req.tenantId,
      name: template.name,
      description: template.description,
      icon: template.icon,
      fields: template.fields,
      workflowEnabled: template.workflowEnabled,
      workflowStages: template.workflowStages,
      settings: template.settings,
      defaultPermissions: template.defaultPermissions
    };

    const newModule = await Module.create(moduleData);

    // Increment download count
    template.downloads += 1;
    await template.save();

    res.status(201).json({
      message: "Template installed successfully",
      module: newModule
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= EXPORT MODULE AS TEMPLATE =================
exports.exportModuleAsTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, isPublic, tags, isPremium, price } = req.body;

    const module = await Module.findOne({
      _id: id,
      tenantId: req.tenantId
    });

    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    const templateData = {
      name: name || module.name,
      description: description || module.description,
      category: category || "Custom",
      icon: module.icon,
      fields: module.fields,
      workflowEnabled: module.workflowEnabled,
      workflowStages: module.workflowStages,
      settings: module.settings,
      defaultPermissions: module.defaultPermissions,
      createdBy: req.user._id,
      isPublic: isPublic || false,
      tags: tags || [],
      isPremium: isPremium || false,
      price: price || 0
    };

    const template = await ModuleTemplate.create(templateData);

    res.status(201).json({
      message: "Module exported as template successfully",
      template
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET CATEGORIES =================
exports.getCategories = async (req, res) => {
  try {
    const categories = await ModuleTemplate.aggregate([
      { $match: { isActive: true, isPublic: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

