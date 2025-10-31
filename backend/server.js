// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const leaveRoutes = require("./routes/leaveRoutes");
const userRoutes = require("./routes/userRoutes");
const leaveBalanceRoutes = require("./routes/leaveBalanceRoutes");
const holidayRoutes = require("./routes/holidayRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
require("dotenv").config();

const app = express();

// CORS configuration
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/leaves", leaveRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leave-balances", leaveBalanceRoutes);
app.use("/api/holidays", holidayRoutes);
app.use("/api/analytics", analyticsRoutes);

// Root API endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'HR Leave Tracker API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      users: '/api/users',
      leaves: '/api/leaves',
      leaveBalances: '/api/leave-balances',
      holidays: '/api/holidays',
      analytics: '/api/analytics'
    }
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");
    const port = process.env.PORT || 5001;
    app.listen(port, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${port}`);
      console.log(`📡 API available at: http://localhost:${port}/api`);
      console.log(`🏥 Health check: http://localhost:${port}/api/health`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
