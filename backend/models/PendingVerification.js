const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const pendingVerificationSchema = new mongoose.Schema(
  {
    // User data
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    phone: { type: String },
    address: { type: String },
    role: {
      type: String,
      enum: ["user", "pharmacist", "parashop_manager"],
      default: "user",
    },
    
    // Verification token
    verificationToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    
    // Expiry (tokens expire after 24 hours)
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // Auto-delete expired documents
    },
  },
  { timestamps: true }
);

// Hash password before save
pendingVerificationSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

module.exports = mongoose.model("PendingVerification", pendingVerificationSchema);
