const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    unique: true,
    required: true
  },
  password: { 
    type: String, 
    required: function() { return !this.googleId; } 
  },
  role: {
    type: String,
    enum: ["admin", "user"],
    default: "user"
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tenant"
  },
  googleId: String,
  resetPasswordOTP: String,
  resetPasswordExpires: Date,
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
