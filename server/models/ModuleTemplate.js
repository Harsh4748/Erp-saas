const mongoose = require("mongoose");

const moduleTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  category: {
    type: String,
    required: true,
    enum: ["HR", "Finance", "Sales", "Marketing", "Operations", "Inventory", "Custom"]
  },
  icon: {
    type: String,
    default: "📦"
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
        ref: "ModuleTemplate"
      },
      order: {
        type: Number,
        default: 0
      }
    }
  ],
  workflowEnabled: {
    type: Boolean,
    default: false
  },
  workflowStages: [
    {
      name: String,
      status: String,
      color: String,
      order: Number
    }
  ],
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
  },
  defaultPermissions: {
    canCreate: Boolean,
    canRead: Boolean,
    canUpdate: Boolean,
    canDelete: Boolean,
    canApprove: Boolean
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  price: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0
  },
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

moduleTemplateSchema.index({ category: 1, isPublic: 1 });
moduleTemplateSchema.index({ tags: 1 });

module.exports = mongoose.model("ModuleTemplate", moduleTemplateSchema);

