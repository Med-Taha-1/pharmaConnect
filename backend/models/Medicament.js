const mongoose = require("mongoose");

const medicamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Medicament name is required"],
      trim: true
    },

    description: {
      type: String,
      trim: true
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },

    manufacturer: {
      type: String,
      trim: true
    },

    requiresPrescription: {
      type: Boolean,
      default: false
    },

    dosage: {
      type: String,
      trim: true
    },

    sideEffects: {
      type: String,
      trim: true
    },

    image: {
      type: String,
      default: null
    },

    isActive: {
      type: Boolean,
      default: true
    },

    // ⭐ NEW: link medicament to pharmacy
    pharmacy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true
    },

    // ⭐ NEW: stock per pharmacy
    stock: {
      quantity: {
        type: Number,
        default: 0,
        min: 0
      },

      price: {
        type: Number,
        default: 0
      }
    }
  },
  { timestamps: true }
);

// 🔍 INDEXES FOR PERFORMANCE
// Unique constraint: one medicament name per pharmacy
medicamentSchema.index({ pharmacy: 1, name: 1 }, { unique: true });

// Search indexes
medicamentSchema.index({
  name: "text",
  description: "text",
  category: "text"
});

// Other common queries
medicamentSchema.index({ pharmacy: 1, category: 1 });
medicamentSchema.index({ pharmacy: 1, isActive: 1 });
medicamentSchema.index({ requiresPrescription: 1 });
medicamentSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Medicament", medicamentSchema);