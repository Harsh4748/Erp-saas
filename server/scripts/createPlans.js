const mongoose = require("mongoose");
require("dotenv").config();
const Plan = require("../models/Plan");

async function seedPlans() {
  await mongoose.connect(process.env.MONGO_URI);

  await Plan.deleteMany({});

  await Plan.create([
    {
      name: "Free",
      price: 0,
      description: "Basic trial plan",
      maxUsers: 3,
      maxModules: 2,
      maxRecords: 100,
      analyticsAccess: false
    },
    {
      name: "Pro",
      price: 2000,
      description: "Professional tier",
      maxUsers: 10,
      maxModules: 10,
      maxRecords: 1000,
      analyticsAccess: true
    },
    {
      name: "Enterprise",
      price: 5000,
      description: "Enterprise tier",
      maxUsers: 100,
      maxModules: 100,
      maxRecords: 10000,
      analyticsAccess: true
    }
  ]);

  console.log("Plans created");
  process.exit();
}

seedPlans();