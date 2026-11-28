const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
// Load env
dotenv.config();

const cors = require("cors");
const morgan = require("morgan");

const http = require("http");
const {Server} = require("socket.io");

const connectDB = require("./config/db");
const errorHandler = require("./middlewares/errorMiddleware");

// Routes
const authRoutes = require("./routes/owner/authRoutes");
const menuItemRoutes = require("./routes/owner/menuItemRoutes");
const tableRoutes = require("./routes/owner/tableRoutes");
const ownerOrderRoutes = require("./routes/owner/orderRoutes");
const ownercategoryRoutes = require("./routes/owner/categoryRoutes");
const ownerdashboardRoutes = require("./routes/owner/dashboardRoutes");

const customerMenuItemsRoutes = require("./routes/customer/menuItemRoutes");
const customerOrderRoutes = require("./routes/customer/orderRoutes");

// Connect DB
connectDB();

// Create express app
const app = express();

// Create HTTP server
const server = http.createServer(app);

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "https://cafe-app-self.vercel.app",
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) => url.trim().replace(/\/$/, ""))
    : []),
].filter(Boolean);

// Create socket server
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make io globally accessible
global.io = io;

// Socket connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Owner joins cafe room
  socket.on("joinCafe", (userId) => {
    socket.join(userId);

    console.log(`Owner joined cafe room: ${userId}`);
  });

  // Customer joins table room
  socket.on("joinTable", (tableId) => {
    socket.join(tableId);

    console.log(`Customer joined table room: ${tableId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Middlewares
app.use(morgan("dev"));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json());

app.use(express.urlencoded({extended: true}));

// Owner routes
app.use("/api/owner/auth", authRoutes);
app.use("/api/owner/menuitems", menuItemRoutes);
app.use("/api/owner/tables", tableRoutes);
app.use("/api/owner/orders", ownerOrderRoutes);
app.use("/api/owner/categories", ownercategoryRoutes);
app.use("/api/owner/dashboard", ownerdashboardRoutes);

// Customer routes
app.use("/api/customer/menuitem", customerMenuItemsRoutes);
app.use("/api/customer/orders", customerOrderRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Cafe Ordering API is running",
  });
});

// Error handler
app.use(errorHandler);


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
