const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  permissions: [
    {
      type: String
    }
  ]
});

module.exports = mongoose.model("Role", roleSchema);