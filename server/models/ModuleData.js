const mongoose = require("mongoose");

const moduleDataSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tenant",
    required: true
  },
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Module",
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Attachments
  attachments: [
    {
      fieldKey: String,
      fileName: String,
      fileUrl: String,
      fileType: String,
      fileSize: Number,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  // Status workflow
  status: {
    type: String,
    default: "draft",
    enum: ["draft", "submitted", "in_review", "approved", "rejected", "archived"]
  },
  previousStatus: {
    type: String
  },
  statusChangedAt: {
    type: Date
  },
  statusChangedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  // Workflow stage tracking
  currentStage: {
    type: mongoose.Schema.Types.ObjectId
  },
  // Comments
  comments: [
    {
      message: {
        type: String,
        required: true
      },
      status: {
        type: String
      },
      commentedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
      },
      attachments: [
        {
          fileName: String,
          fileUrl: String
        }
      ],
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  // Approval tracking
  approvals: [
    {
      stageName: String,
      approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      approvedAt: {
        type: Date
      },
      comments: String
    }
  ],
  // Due dates
  dueDate: {
    type: Date
  },
  // Priority
  priority: {
    type: String,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium"
  },
  // Tags
  tags: [String]
}, { timestamps: true });

// Indexes for efficient queries
moduleDataSchema.index({ tenantId: 1, moduleId: 1, status: 1 });
moduleDataSchema.index({ tenantId: 1, createdBy: 1 });
moduleDataSchema.index({ tenantId: 1, assignedTo: 1 });
moduleDataSchema.index({ "data": 1 });

module.exports = mongoose.model("ModuleData", moduleDataSchema);
