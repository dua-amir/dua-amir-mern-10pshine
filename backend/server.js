const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const logger = require("pino")({
  transport: {
    target: "pino-pretty", // Makes logs readable in the console
    options: { colorize: true },
  },
});

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json()); // To parse JSON bodies
app.use(cookieParser());

// Basic Route
app.get("/", (req, res) => {
  logger.info("Root route accessed");
  res.send("Notes App Backend is Running!");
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
    app.listen(PORT, () => {
      logger.info(`Server is running on port: ${PORT}`);
    });
  })
  .catch((err) => {
    logger.error("Error connecting to MongoDB:", err);
  });
