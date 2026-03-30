require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");
const connectDB = require("./config/db");
const Plan = require("./models/Plan");

const PORT = process.env.PORT || 5000;

const ensureFreePlan = async () => {
  const existing = await Plan.findOne({ name: "Free" });

  if (!existing) {
    await Plan.create({
      name: "Free",
      analyticsAccess: false
    });

    console.log("✅ Free plan created");
  }
};

const startServer = async () => {
  await connectDB();
  await ensureFreePlan();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // expect client to send tenantId to join
    socket.on("joinTenant", (tenantId) => {
      socket.join(tenantId);
      console.log(`Socket ${socket.id} joined tenant ${tenantId}`);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });

  app.set("io", io);

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();