const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
  createItem,
  getItems,
  getItemById,
  updateItem,
  updateItemAvailability,
  updateItemStock,
  deleteItem,
  syncDefaultItems,
} = require("../controllers/itemController");

const {
  verifyToken,
  adminOnly,
} = require("../middleware/authMiddleware");

// ===============================
// MULTER CONFIGURATION
// ===============================

const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
    files: 4,
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only PNG, JPG, JPEG and WEBP images are allowed"
        )
      );
    }
  },
});

// ===============================
// SYNC DEFAULT FOOD ITEMS
// ===============================

router.post(
  "/sync-defaults",
  verifyToken,
  adminOnly,
  syncDefaultItems
);

// ===============================
// PUBLIC ROUTES
// ===============================

// Get all food items
router.get("/", getItems);

// Get single food item
router.get("/:id", getItemById);

// ===============================
// ADMIN - ADD FOOD
// ===============================

router.post(
  "/",
  verifyToken,
  adminOnly,
  upload.array("images", 4),
  createItem
);

// ===============================
// ADMIN - UPDATE FOOD
// ===============================

router.patch("/:id/availability", updateItemAvailability);
router.put("/:id/availability", updateItemAvailability);

router.patch("/:id/stock", updateItemStock);
router.put("/:id/stock", updateItemStock);

router.put(
  "/:id",
  verifyToken,
  adminOnly,
  upload.array("images", 4),
  updateItem
);

// ===============================
// ADMIN - DELETE FOOD
// ===============================

router.delete(
  "/:id",
  verifyToken,
  adminOnly,
  deleteItem
);

// ===============================
// EXPORT
// ===============================

module.exports = router;