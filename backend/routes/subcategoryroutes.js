const express = require("express");

const router = express.Router();

const {
  createSubCategory,
  getSubCategories,
  getSubCategoriesByCategory,
  updateSubCategory,
  updateSubCategoryOrder,
  deleteSubCategory,
} = require("../controllers/subCategoryController");

router.post("/", createSubCategory);

router.get("/", getSubCategories);

router.get("/category/:categoryId", getSubCategoriesByCategory);

// Order update route must be registered BEFORE :id route
router.put("/order", updateSubCategoryOrder);

router.put("/:id", updateSubCategory);

router.delete("/:id", deleteSubCategory);

module.exports = router;