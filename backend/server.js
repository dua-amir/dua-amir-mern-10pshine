const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const fs = require("fs");
const logger = require("pino")({
  transport: {
    target: "pino-pretty",
    options: { colorize: true },
  },
});

// Load environment variables
dotenv.config();

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Basic Route
app.get("/", (req, res) => {
  logger.info("Root route accessed");
  res.send("Notes App Backend is Running!");
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Import Routes
const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/notes"); // Use only the merged router

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

// Error Handler Middleware (must be last)
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

// MongoDB Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/notesApp";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    logger.info("Successfully connected to MongoDB");
    // Only listen if the file is run directly (not required as a module for testing)
    if (process.env.NODE_ENV !== "test") {
      app.listen(PORT, () => {
        console.log(`Server is running on port: ${PORT}`);
      });
    }
  })
  .catch((err) => {
    logger.error("Error connecting to MongoDB:", err);
    process.exit(1);
  });

module.exports = app;
