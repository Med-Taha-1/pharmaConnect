const Medicament = require("../models/Medicament");
const Stock = require("../models/Stock");
const { getFile, deleteFile } = require("../utils/minioService");
const { sendMinIOImageAsStream } = require("../utils/minioDownloadHelper");

// ✅ CORRIGÉ: fonction asynchrone pour vérifier si un pharmacien possède un médicament
async function assertPharmacistOwnsMedicament(req, medicamentId) {
  if (req.user.role !== "pharmacist") return true;
  if (!req.user.pharmacy) return false;

  const ownStock = await Stock.findOne({
    medicament: medicamentId,
    pharmacy: req.user.pharmacy,
  }).select("_id");

  return Boolean(ownStock);
}

// ─────────────────────────────────────────────
// PUBLIC
// ─────────────────────────────────────────────

// GET /api/medicaments
// Optional filters: ?search=doliprane&category=antibiotique&requiresPrescription=true
exports.getAll = async (req, res) => {
  try {
    const { search, category, requiresPrescription, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = { $regex: category, $options: "i" };
    if (requiresPrescription !== undefined) {
      filter.requiresPrescription = requiresPrescription === "true";
    }
    if (search) {
      filter.$text = { $search: search };
    }

    const medicaments = await Medicament.find(filter)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Medicament.countDocuments(filter);

    res.json({ total, page: Number(page), data: medicaments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/medicaments/:id
// Full medicament details — used when user clicks "consult"
exports.getOne = async (req, res) => {
  try {
    const medicament = await Medicament.findById(req.params.id);
    if (!medicament) {
      return res.status(404).json({ message: "Medicament not found." });
    }
    res.json(medicament);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/medicaments/:id/availability
// Shows which pharmacies have this medicament, their stock and price
exports.getAvailability = async (req, res) => {
  try {
    const stocks = await Stock.find({ medicament: req.params.id })
      .populate("pharmacy", "name address phone location isActive")
      .select("quantity price expiryDate isAvailable isLowStock isExpired pharmacy");

    // Only show active pharmacies with available (non-expired) stock
    const available = stocks.filter(
      (s) => s.pharmacy && s.pharmacy.isActive && s.isAvailable && !s.isExpired
    );

    res.json({
      medicamentId: req.params.id,
      availableIn: available.length,
      data: available
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// ADMIN + PHARMACIST (OWN DATA)
// ─────────────────────────────────────────────

// POST /api/medicaments
exports.create = async (req, res) => {
  try {
    // Handle image if uploaded
    if (req.file?.minioPath) {
      req.body.image = req.file.minioPath;
    }

    const medicament = await Medicament.create(req.body);

    if (req.user.role === "pharmacist") {
      if (!req.user.pharmacy) {
        // If creation fails, delete the uploaded image
        if (req.file?.minioPath) {
          try {
            await deleteFile(process.env.MINIO_BUCKET_NAME, req.file.minioPath);
          } catch (deleteErr) {
            console.error("Error deleting orphaned image:", deleteErr);
          }
        }
        await Medicament.findByIdAndDelete(medicament._id);
        return res.status(400).json({ message: "No pharmacy is assigned to this pharmacist account." });
      }

      const { price, quantity = 0, lowStockThreshold = 10, expiryDate = null } = req.body;
      if (price === undefined) {
        await Medicament.findByIdAndDelete(medicament._id);
        return res.status(400).json({ message: "price is required when pharmacist creates a medicament." });
      }

      await Stock.create({
        medicament: medicament._id,
        pharmacy: req.user.pharmacy,
        price,
        quantity,
        lowStockThreshold,
        expiryDate,
      });
    }

    res.status(201).json(medicament);
  } catch (err) {
    // If creation failed but file was uploaded, DELETE it from MinIO
    if (req.file?.minioPath) {
      try {
        await deleteFile(process.env.MINIO_BUCKET_NAME, req.file.minioPath);
        console.log(`🗑️ Deleted orphaned image: ${req.file.minioPath}`);
      } catch (deleteErr) {
        console.error("Error deleting orphaned image:", deleteErr);
      }
    }
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/medicaments/:id
exports.update = async (req, res) => {
  try {
    const canUpdate = await assertPharmacistOwnsMedicament(req, req.params.id);
    if (!canUpdate)
      return res.status(403).json({ message: "Access denied. You can only update medicaments in your pharmacy." });

    // If new image uploaded, delete old one and update
    if (req.file?.minioPath) {
      const medicament = await Medicament.findById(req.params.id);
      if (medicament?.image) {
        try {
          await deleteFile(process.env.MINIO_BUCKET_NAME, medicament.image);
        } catch (err) {
          console.error("Error deleting old image:", err);
        }
      }
      req.body.image = req.file.minioPath;
    }

    const medicament = await Medicament.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!medicament) {
      return res.status(404).json({ message: "Medicament not found." });
    }
    res.json(medicament);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/medicaments/:id
exports.remove = async (req, res) => {
  try {
    const canRemove = await assertPharmacistOwnsMedicament(req, req.params.id);
    if (!canRemove)
      return res.status(403).json({ message: "Access denied. You can only delete medicaments in your pharmacy." });

    if (req.user.role === "pharmacist") {
      await Stock.deleteOne({ medicament: req.params.id, pharmacy: req.user.pharmacy });

      const hasOtherStock = await Stock.exists({ medicament: req.params.id });
      if (hasOtherStock) {
        return res.json({ message: "Stock entry removed from your pharmacy. Medicament kept for other pharmacies." });
      }
    }

    const medicament = await Medicament.findByIdAndDelete(req.params.id);
    if (!medicament) {
      return res.status(404).json({ message: "Medicament not found." });
    }

    // Delete image from MinIO if exists
    if (medicament.image) {
      try {
        await deleteFile(process.env.MINIO_BUCKET_NAME, medicament.image);
      } catch (err) {
        console.error("Error deleting image:", err);
      }
    }

    // Also clean up all stock entries for this medicament
    await Stock.deleteMany({ medicament: req.params.id });
    res.json({ message: "Medicament and its stock entries deleted." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/medicaments/:id/image
// Retrieve medicament image from MinIO
exports.getImage = async (req, res) => {
  try {
    const medicament = await Medicament.findById(req.params.id);
    if (!medicament || !medicament.image) {
      return res.status(404).json({ message: "Image not found." });
    }

    const stream = await getFile(process.env.MINIO_BUCKET_NAME, medicament.image);
    
    // Detect mime type from file extension
    const ext = medicament.image.split(".").pop().toLowerCase();
    const mimeTypes = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif"
    };
    const mimeType = mimeTypes[ext] || "image/png";

    sendMinIOImageAsStream(res, stream, mimeType);
  } catch (err) {
    console.error("getImage error:", err);
    res.status(500).json({ message: err.message });
  }
};