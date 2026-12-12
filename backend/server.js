require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const app = express();
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(v => v.trim());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "10kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

app.get("/", (req, res) => res.json({ success: true, message: "TaskFlow API is running" }));
app.get("/api/health", (req, res) => res.json({ success: true, status: "healthy" }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ success: false, message: "Email already registered" });
  if (err.name === "ValidationError") return res.status(400).json({ success: false, message: err.message });
  res.status(err.message === "Not allowed by CORS" ? 403 : 500).json({
    success: false, message: process.env.NODE_ENV === "production" ? "Server error" : err.message
  });
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`TaskFlow API running on port ${PORT}`)))
  .catch(error => { console.error("Database connection failed:", error.message); process.exit(1); });
