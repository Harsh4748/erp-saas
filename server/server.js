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
      price: 0,
      description: "Basic trial plan",
      maxUsers: 3,
      maxModules: 2,
      maxRecords: 100,
      analyticsAccess: true,
      features: ["Basic task management", "Up to 3 users", "Up to 2 modules"],
      isActive: true
    });
    console.log("✅ Free plan created (Analytics Enabled)");
  } else {
    let updated = false;
    if (!existing.analyticsAccess) { existing.analyticsAccess = true; updated = true; }
    if (existing.maxUsers == null) { existing.maxUsers = 3; updated = true; }
    if (existing.maxModules == null) { existing.maxModules = 2; updated = true; }
    if (existing.maxRecords == null) { existing.maxRecords = 100; updated = true; }
    if (updated) {
      await existing.save();
      console.log("✅ Free plan updated (Defaults & Analytics Enabled)");
    }
  }
};

const startServer = async () => {
  await connectDB();
  await ensureFreePlan();
  require("./jobs/trialReminder");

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

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Stop the existing server or start this one with PORT=5001.`);
      process.exit(1);
    }

    throw error;
  });

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
