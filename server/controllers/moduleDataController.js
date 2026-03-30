const ModuleData = require("../models/ModuleData");
const Module = require("../models/Module");
const Tenant = require("../models/Tenant");
const Activity = require("../models/Activity");

// Helper function to log activity
const logActivity = async (tenantId, userId, action, description) => {
  try {
    await Activity.create({
      tenantId,
      user: userId,
      action,
      description
    });
  } catch (error) {
    console.error("Activity log error:", error);
  }
};

// ================= CREATE =================
exports.createData = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { data, status, priority, tags, dueDate, assignedTo } = req.body;

    // Get module to check settings
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    // Check plan limits
    const tenant = await Tenant.findById(req.tenantId).populate("plan");
    const dataCount = await ModuleData.countDocuments({ tenantId: req.tenantId });
    
    if (dataCount >= tenant.plan.maxRecords) {
      return res.status(403).json({ 
        message: "Record limit reached. Upgrade your plan." 
      });
    }

    // Determine initial status
    let initialStatus = status || "draft";
    if (module.settings.requireApproval) {
      initialStatus = "submitted";
    }

    const moduleData = await ModuleData.create({
      tenantId: req.tenantId,
      moduleId,
      createdBy: req.user._id,
      assignedTo: assignedTo || req.user._id,
      data,
      status: initialStatus,
      priority: priority || "medium",
      tags: tags || [],
      dueDate,
      currentStage: module.workflowEnabled && module.workflowStages.length > 0 
        ? module.workflowStages[0]._id 
        : null
    });

    // Log activity
    await logActivity(
      req.tenantId, 
      req.user._id, 
      "CREATE", 
      `Created new ${module.name} record`
    );

    res.status(201).json(moduleData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= READ (All) =================
exports.getAllData = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { 
      status, 
      priority, 
      assignedTo, 
      search,
      startDate, 
      endDate,
      page = 1,
      limit = 50
    } = req.query;

    const query = { 
      tenantId: req.tenantId,
      moduleId
    };

    // Apply filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    
    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Text search in data fields
    if (search) {
      query.$or = [
        { "data": { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } }
      ];
    }

    const skip = (page - 1) * limit;
    
    const [records, total] = await Promise.all([
      ModuleData.find(query)
        .populate("createdBy", "name email")
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      ModuleData.countDocuments(query)
    ]);

    res.json({
      records,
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

// ================= READ (One) =================
exports.getDataById = async (req, res) => {
  try {
    const { moduleId, id } = req.params;

    const moduleData = await ModuleData.findOne({
      _id: id,
      tenantId: req.tenantId,
      moduleId
    })
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .populate("comments.commentedBy", "name email")
    .populate("approvals.approvedBy", "name email");

    if (!moduleData) {
      return res.status(404).json({ message: "Record not found" });
    }

    res.json(moduleData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE =================
exports.updateData = async (req, res) => {
  try {
    const { moduleId, id } = req.params;
    const { data, priority, tags, dueDate, assignedTo, status } = req.body;

    const moduleData = await ModuleData.findOne({
      _id: id,
      tenantId: req.tenantId,
      moduleId
    });

    if (!moduleData) {
      return res.status(404).json({ message: "Record not found" });
    }

    // Check if user can update
    const module = await Module.findById(moduleId);
    if (!module.defaultPermissions.canUpdate) {
      return res.status(403).json({ message: "Update not allowed for this module" });
    }

    // Update fields
    if (data) moduleData.data = { ...moduleData.data, ...data };
    if (priority) moduleData.priority = priority;
    if (tags) moduleData.tags = tags;
    if (dueDate) moduleData.dueDate = dueDate;
    if (assignedTo) moduleData.assignedTo = assignedTo;
    
    // Status change
    if (status && status !== moduleData.status) {
      moduleData.previousStatus = moduleData.status;
      moduleData.status = status;
      moduleData.statusChangedAt = new Date();
      moduleData.statusChangedBy = req.user._id;
    }

    await moduleData.save();

    // Log activity
    await logActivity(
      req.tenantId, 
      req.user._id, 
      "UPDATE", 
      `Updated ${module.name} record`
    );

    res.json(moduleData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE =================
exports.deleteData = async (req, res) => {
  try {
    const { moduleId, id } = req.params;

    const moduleData = await ModuleData.findOne({
      _id: id,
      tenantId: req.tenantId,
      moduleId
    });

    if (!moduleData) {
      return res.status(404).json({ message: "Record not found" });
    }

    // Check if user can delete
    const module = await Module.findById(moduleId);
    if (!module.defaultPermissions.canDelete) {
      return res.status(403).json({ message: "Delete not allowed for this module" });
    }

    await ModuleData.findByIdAndDelete(id);

    // Log activity
    await logActivity(
      req.tenantId, 
      req.user._id, 
      "DELETE", 
      `Deleted ${module.name} record`
    );

    res.json({ message: "Record deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= ADD COMMENT =================
exports.addComment = async (req, res) => {
  try {
    const { moduleId, id } = req.params;
    const { message, status } = req.body;

    const moduleData = await ModuleData.findOne({
      _id: id,
      tenantId: req.tenantId,
      moduleId
    });

    if (!moduleData) {
      return res.status(404).json({ message: "Record not found" });
    }

    // Add comment
    moduleData.comments.push({
      message,
      status,
      commentedBy: req.user._id
    });

    // If status is provided in comment, update status too
    if (status && status !== moduleData.status) {
      moduleData.previousStatus = moduleData.status;
      moduleData.status = status;
      moduleData.statusChangedAt = new Date();
      moduleData.statusChangedBy = req.user._id;
    }

    await moduleData.save();

    // Populate and return
    const updated = await ModuleData.findById(id)
      .populate("comments.commentedBy", "name email");

    // Log activity
    const module = await Module.findById(moduleId);
    await logActivity(
      req.tenantId, 
      req.user._id, 
      "COMMENT", 
      `Added comment on ${module.name} record`
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= APPROVE/REJECT =================
exports.approveData = async (req, res) => {
  try {
    const { moduleId, id } = req.params;
    const { action, comments } = req.body; // action: 'approve' or 'reject'

    const moduleData = await ModuleData.findOne({
      _id: id,
      tenantId: req.tenantId,
      moduleId
    });

    if (!moduleData) {
      return res.status(404).json({ message: "Record not found" });
    }

    const newStatus = action === "approve" ? "approved" : "rejected";
    
    moduleData.previousStatus = moduleData.status;
    moduleData.status = newStatus;
    moduleData.statusChangedAt = new Date();
    moduleData.statusChangedBy = req.user._id;

    // Add approval record
    moduleData.approvals.push({
      stageName: moduleData.status,
      approvedBy: req.user._id,
      approvedAt: new Date(),
      comments
    });

    await moduleData.save();

    // Log activity
    const module = await Module.findById(moduleId);
    await logActivity(
      req.tenantId, 
      req.user._id, 
      action.toUpperCase(), 
      `${action === "approve" ? "Approved" : "Rejected"} ${module.name} record`
    );

    res.json(moduleData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= BULK OPERATIONS =================
exports.bulkUpdate = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { ids, action, data } = req.body; // ids: array of record IDs, action: 'delete' | 'update'

    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({ message: "Invalid IDs array" });
    }

    let result;

    if (action === "delete") {
      result = await ModuleData.deleteMany({
        _id: { $in: ids },
        tenantId: req.tenantId,
        moduleId
      });
      
      await logActivity(
        req.tenantId, 
        req.user._id, 
        "BULK_DELETE", 
        `Deleted ${result.deletedCount} records`
      );
    } else if (action === "update") {
      result = await ModuleData.updateMany(
        { _id: { $in: ids }, tenantId: req.tenantId, moduleId },
        { $set: data }
      );

      await logActivity(
        req.tenantId, 
        req.user._id, 
        "BULK_UPDATE", 
        `Updated ${result.modifiedCount} records`
      );
    }

    res.json({ 
      message: "Bulk operation completed", 
      modifiedCount: result.modifiedCount || result.deletedCount 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET STATISTICS =================
exports.getStatistics = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { startDate, endDate } = req.query;

    const matchQuery = { 
      tenantId: req.tenantId,
      moduleId
    };

    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }

    const [stats, statusBreakdown, priorityBreakdown] = await Promise.all([
      // Total count
      ModuleData.countDocuments(matchQuery),
      
      // Status breakdown
      ModuleData.aggregate([
        { $match: matchQuery },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]),
      
      // Priority breakdown
      ModuleData.aggregate([
        { $match: matchQuery },
        { $group: { _id: "$priority", count: { $sum: 1 } } }
      ])
    ]);

    res.json({
      total: stats,
      byStatus: statusBreakdown.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      byPriority: priorityBreakdown.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

