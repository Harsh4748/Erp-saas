const ModuleData = require("../models/ModuleData");
const Module = require("../models/Module");

// ================= GENERATE REPORT =================
exports.generateReport = async (req, res) => {
  try {
    const { 
      moduleId, 
      fields = [], 
      filters = {}, 
      groupBy,
      aggregate,
      startDate, 
      endDate,
      sortBy,
      sortOrder = "desc"
    } = req.body;

    // Validate module exists
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    // Build match query
    const matchQuery = { 
      tenantId: req.tenantId,
      moduleId
    };

    // Apply date range
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }

    // Apply custom filters
    if (filters.status) matchQuery.status = filters.status;
    if (filters.priority) matchQuery.priority = filters.priority;
    if (filters.assignedTo) matchQuery.assignedTo = filters.assignedTo;

    // Apply field-specific filters
    Object.keys(filters).forEach(key => {
      if (key.startsWith('data.')) {
        matchQuery[key] = filters[key];
      }
    });

    let pipeline = [];

    // Match stage
    pipeline.push({ $match: matchQuery });

    // If fields are specified, project only those
    if (fields.length > 0) {
      const projectObj = { createdAt: 1, status: 1, priority: 1 };
      fields.forEach(field => {
        projectObj[`data.${field}`] = 1;
      });
      pipeline.push({ $project: projectObj });
    }

    // Grouping
    if (groupBy) {
      let groupStage = {
        $group: {
          _id: `$${groupBy}`,
          count: { $sum: 1 }
        }
      };

      // Add aggregations
      if (aggregate) {
        if (aggregate.includes('sum')) {
          groupStage.$group.total = { $sum: "$data." + aggregate.replace('sum_', '') };
        }
        if (aggregate.includes('avg')) {
          groupStage.$group.average = { $avg: "$data." + aggregate.replace('avg_', '') };
        }
      }

      pipeline.push(groupStage);
      pipeline.push({ $sort: { count: sortOrder === 'asc' ? 1 : -1 } });
    } else {
      // Sort by createdAt if no grouping
      const sortField = sortBy || "createdAt";
      pipeline.push({ $sort: { [sortField]: sortOrder === 'asc' ? 1 : -1 } });
    }

    const results = await ModuleData.aggregate(pipeline);

    res.json({
      moduleName: module.name,
      totalRecords: results.length,
      results,
      filters: {
        startDate,
        endDate,
        groupBy,
        aggregate
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET MODULE ANALYTICS =================
exports.getModuleAnalytics = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    // Get creation trend
    const creationTrend = await ModuleData.aggregate([
      {
        $match: {
          tenantId: req.tenantId,
          moduleId: module._id,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Status distribution
    const statusDistribution = await ModuleData.aggregate([
      {
        $match: {
          tenantId: req.tenantId,
          moduleId: module._id
        }
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    // Priority distribution
    const priorityDistribution = await ModuleData.aggregate([
      {
        $match: {
          tenantId: req.tenantId,
          moduleId: module._id
        }
      },
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 }
        }
      }
    ]);

    // Top contributors
    const topContributors = await ModuleData.aggregate([
      {
        $match: {
          tenantId: req.tenantId,
          moduleId: module._id
        }
      },
      {
        $group: {
          _id: "$createdBy",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      moduleName: module.name,
      period: `${days} days`,
      creationTrend,
      statusDistribution,
      priorityDistribution,
      topContributors
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= EXPORT DATA =================
exports.exportData = async (req, res) => {
  try {
    const { moduleId, format = "json", filters = {} } = req.body;

    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    const query = { 
      tenantId: req.tenantId,
      moduleId 
    };

    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;

    const records = await ModuleData.find(query)
      .populate("createdBy", "name")
      .populate("assignedTo", "name")
      .lean();

    if (format === "csv") {
      // Convert to CSV
      const headers = ["ID", "Status", "Priority", "Created At", "Created By", "Assigned To"];
      
      // Add dynamic fields from module
      module.fields.forEach(field => {
        headers.push(field.label);
      });

      const csvRows = [headers.join(",")];

      records.forEach(record => {
        const row = [
          record._id.toString(),
          record.status,
          record.priority,
          record.createdAt?.toISOString() || "",
          record.createdBy?.name || "",
          record.assignedTo?.name || ""
        ];

        // Add dynamic data
        module.fields.forEach(field => {
          const value = record.data?.[field.key] || "";
          row.push(`"${String(value).replace(/"/g, '""')}"`);
        });

        csvRows.push(row.join(","));
      });

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=${module.name}-export.csv`);
      return res.send(csvRows.join("\n"));
    }

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

