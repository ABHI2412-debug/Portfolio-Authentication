// backend/src/server.js
import dotenv from "dotenv";
dotenv.config(); // MUST be first

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import jobsRoutes from "./routes/jobs.routes.js";
import usersRoutes from "./routes/users.routes.js";  // ✅ UNCOMMENTED
import passport from "passport";
import session from "express-session";
import "./config/passport.js"; // Load Google OAuth config
import applicationsRoutes from "./routes/applications.routes.js";

// ----------------------------
// Connect to MongoDB
// ----------------------------
connectDB();

// ----------------------------
// Express App
// ----------------------------
const app = express();

// ----------------------------
// Middleware
// ----------------------------
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true, // Allow cookies from frontend
}));
app.use(express.json());
app.use(cookieParser());

// Session for passport (needed for OAuth)
app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());

// ----------------------------
// Routes
// ----------------------------
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/users", usersRoutes);  // ✅ UNCOMMENTED - Users routes
app.use("/api/applications", applicationsRoutes);

// Health check route
app.get("/", (req, res) => res.send("🚀 Job Portal API Running"));

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.url} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ 
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

// ----------------------------
// Start server
// ----------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  // console.log(`🔗 API URL: http://localhost:${PORT}`);
  // console.log(`🔗 Auth routes: http://localhost:${PORT}/api/auth`);
  // console.log(`💼 Jobs routes: http://localhost:${PORT}/api/jobs`);
  // console.log(`👥 Users routes: http://localhost:${PORT}/api/users`); // ✅ Added log
  // console.log(`📝 Applications routes: http://localhost:${PORT}/api/applications`);
});

console.log("MONGO_URI:", process.env.MONGO_URI);