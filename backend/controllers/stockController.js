const Stock = require("../models/Stock");
const Medicament = require("../models/Medicament");

// ─────────────────────────────────────────────
// GET STOCK BY PHARMACY
// ─────────────────────────────────────────────
exports.getByPharmacy = async (req, res) => {
  try {
    const stocks = await Stock.find({ pharmacy: req.params.pharmacyId })
      .populate("medicament", "name category requiresPrescription")
      .populate("pharmacy", "name address");

    res.json({
      count: stocks.length,
      data: stocks,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET LOW STOCK ALERTS FOR PHARMACY
// ─────────────────────────────────────────────
exports.getLowStockAlerts = async (req, res) => {
  try {
    const stocks = await Stock.find({
      pharmacy: req.params.pharmacyId,
      $expr: { $lte: ["$quantity", "$lowStockThreshold"] }
    })
      .populate("medicament", "name category")
      .populate("pharmacy", "name")
      .sort({ quantity: 1 });

    res.json({
      count: stocks.length,
      alerts: stocks,
      data: stocks,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// CREATE STOCK (🔥 FIXED ERP LOGIC)
// ─────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const { pharmacy, medicament, name, category, quantity, price, lowStockThreshold } = req.body;

    if (!pharmacy) {
      return res.status(400).json({ message: "pharmacy is required" });
    }

    let medicamentId = medicament;

    // 🟢 CASE 1: CREATE NEW MEDICAMENT
    if (!medicamentId) {
      if (!name || !category) {
        return res.status(400).json({
          message: "medicament OR (name + category) required",
        });
      }

      const newMed = await Medicament.create({
        name,
        category,
        pharmacy,
      });

      medicamentId = newMed._id;
    }

    // 🟢 FINAL VALIDATION
    if (!medicamentId) {
      return res.status(400).json({
        message: "medicament creation failed",
      });
    }

    // 🟢 CREATE STOCK
    const stock = await Stock.create({
      medicament: medicamentId,
      pharmacy,
      quantity,
      price,
      lowStockThreshold: lowStockThreshold || 10,
    });

    await stock.populate("medicament", "name category");
    await stock.populate("pharmacy", "name");

    res.status(201).json(stock);

  } catch (err) {
    console.error("CREATE STOCK ERROR:", err);
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// UPDATE STOCK
// ─────────────────────────────────────────────
exports.update = async (req, res) => {
  try {
    const { medicament, pharmacy, ...data } = req.body;

    const stock = await Stock.findByIdAndUpdate(
      req.params.id,
      data,
      { new: true, runValidators: true }
    )
      .populate("medicament", "name category")
      .populate("pharmacy", "name");

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.json(stock);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE STOCK
// ─────────────────────────────────────────────
exports.remove = async (req, res) => {
  try {
    const stock = await Stock.findByIdAndDelete(req.params.id);

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.json({ message: "Stock removed" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// UPDATE QUANTITY
// ─────────────────────────────────────────────
exports.updateQuantity = async (req, res) => {
  try {
    const { change } = req.body;

    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    stock.quantity += change;

    if (stock.quantity < 0) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    await stock.save();

    res.json(stock);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};