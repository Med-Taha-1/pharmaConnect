const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv  = require("dotenv");
const connectDB = require("./config/db");
const path = require("path");

dotenv.config();

// 🔍 VALIDATE REQUIRED ENVIRONMENT VARIABLES
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'MINIO_ENDPOINT',
  'MINIO_ACCESS_KEY',
  'MINIO_SECRET_KEY',
  'MINIO_BUCKET_NAME',
  'EMAIL_USER',
  'EMAIL_PASS',
  'BASE_URL',
  'FRONTEND_URL'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  console.error('❌ MISSING ENVIRONMENT VARIABLES:');
  missingVars.forEach(varName => console.error(`   - ${varName}`));
  process.exit(1);
}

console.log('✅ All required environment variables are set');

connectDB();

const { initMinIO } = require('./config/minio');
initMinIO();

const app = express();

// 🔒 SECURITY MIDDLEWARE (BEFORE ROUTES)
app.use(helmet());
// mongoSanitize is applied at route level, not globally
// To use: const mongoSanitize = require("mongo-sanitize"); followed by mongoSanitize(req.body)

// CORS - Restrict to frontend URL only
const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({
  origin: frontendURL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Rate limiting for general API
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: "Too many requests, please try again later"
});

// Rate limiting for auth endpoints (stricter)
// DEVELOPMENT: Increased to 50 for testing. Reduce to 5 for production!
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50, // 🔧 CHANGED: Was 5, now 50 for development
  message: "Too many login attempts, please try again later",
  skip: (req, res) => process.env.NODE_ENV === "development" // Skip if in development
});

// Body parser middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Apply general rate limiter to all API routes
app.use("/api/", generalLimiter);

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ 
    message: "API is running", 
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

// ==================== ROUTES ====================
console.log("Loading routes...");
app.use("/api/auth", authLimiter, require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/pharmacies", require("./routes/pharmacyRoutes"));
app.use("/api/medicaments", require("./routes/medicamentRoutes"));
app.use("/api/stock", require("./routes/stockRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/test", require("./routes/testRoutes"));
app.use("/api/parashops", require("./routes/paraShopRoutes"));
app.use("/api/paraproducts", require("./routes/paraProductRoutes"));
app.use("/api/parastock", require("./routes/paraStockRoutes"));
app.use("/api/paraorders", require("./routes/paraOrderRoutes"));
app.use("/api/chatbot", require("./routes/chatbotRoutes"));
console.log("✅ Routes loaded successfully");

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({ message: "API running", endpoints: "/api/..." });
});

// ==================== VERIFY EMAIL ====================
app.get("/verify-email/:token", async (req, res) => {
  try {
    const User = require("./models/User");
    const { token } = req.params;

    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return res.status(400).json({ message: "Lien de vérification invalide ou expiré" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Compte déjà vérifié" });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ message: "Email vérifié avec succès. Vous pouvez maintenant vous connecter." });

  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({ message: "Erreur lors de la vérification" });
  }
});

// 404 fallback
app.use((req, res) => {
  console.log(`404: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    success: false,
    message: "Route not found",
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("❌ Server error:", err);
  
  // Don't expose internal error details to client
  const isDevelopment = process.env.NODE_ENV === "development";
  const errorMessage = isDevelopment ? err.message : "An error occurred";
  
  res.status(err.status || 500).json({ 
    success: false,
    message: errorMessage,
    ...(isDevelopment && { stack: err.stack })
  });
});

// Global unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}/api`);
});