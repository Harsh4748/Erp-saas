const mongoose = require("mongoose");

const planSchema = new mongoose.Schema({
  name: String,
  price: Number,       // amount in smallest currency unit (e.g., paise)
  description: String,
  maxUsers: Number,
  maxModules: Number,
  maxRecords: Number,
  analyticsAccess: Boolean
});

module.exports = mongoose.model("Plan", planSchema);
