const express = require("express");

const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategoryOrder,
} = require("../controllers/CategoryController");

const router = express.Router();

router.get("/", getCategories);

router.post("/", createCategory);

router.put("/order", updateCategoryOrder);

router.put("/:id", updateCategory);

router.delete("/:id", deleteCategory);

module.exports = router;