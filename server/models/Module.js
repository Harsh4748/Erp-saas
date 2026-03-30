const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tenant",
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  icon: {
    type: String,
    default: "📦"
  },
  isActive: {
    type: Boolean,
    default: true
  },
  fields: [
    {
      label: {
        type: String,
        required: true
      },
      key: {
        type: String,
        required: true
      },
      type: {
        type: String,
        required: true,
        enum: ["text", "number", "date", "datetime", "select", "multiselect", "checkbox", "radio", "textarea", "file", "relation", "currency", "email", "phone", "url"]
      },
      required: {
        type: Boolean,
        default: false
      },
      defaultValue: {
        type: mongoose.Schema.Types.Mixed
      },
      placeholder: {
        type: String
      },
      helpText: {
        type: String
      },
      validation: {
        min: Number,
        max: Number,
        pattern: String,
        message: String
      },
      options: [
        {
          label: String,
          value: String
        }
      ],
      relationModule: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Module"
      },
      conditionalLogic: {
        dependsOn: String,
        showWhen: String,
        value: mongoose.Schema.Types.Mixed
      },
      order: {
        type: Number,
        default: 0
      }
    }
  ],
  // Workflow settings
  workflowEnabled: {
    type: Boolean,
    default: false
  },
  workflowStages: [
    {
      name: {
        type: String,
        required: true
      },
      status: {
        type: String,
        required: true
      },
      color: {
        type: String,
        default: "#6b7280"
      },
      order: Number,
      assignTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      notifyOnEnter: {
        type: Boolean,
        default: false
      },
      notifyEmails: [String]
    }
  ],
  // Module-specific permissions
  defaultPermissions: {
    canCreate: {
      type: Boolean,
      default: true
    },
    canRead: {
      type: Boolean,
      default: true
    },
    canUpdate: {
      type: Boolean,
      default: true
    },
    canDelete: {
      type: Boolean,
      default: false
    },
    canApprove: {
      type: Boolean,
      default: false
    }
  },
  // Settings
  settings: {
    allowAttachments: {
      type: Boolean,
      default: true
    },
    maxAttachments: {
      type: Number,
      default: 5
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    enableComments: {
      type: Boolean,
      default: true
    },
    enableAuditLog: {
      type: Boolean,
      default: true
    }
  }
}, { timestamps: true });

// Index for faster queries
moduleSchema.index({ tenantId: 1, name: 1 });

module.exports = mongoose.model("Module", moduleSchema);
