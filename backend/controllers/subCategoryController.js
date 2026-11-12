const SubCategory = require("../models/SubCategory");
const Category = require("../models/Category");

// =====================================================
// CREATE
// =====================================================

const createSubCategory = async (req, res) => {
  try {
    const { category_id, name } = req.body;

    if (!category_id || !name) {
      return res.status(400).json({
        message: "category_id and name are required",
      });
    }

    const category = await Category.findByPk(category_id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Get last sort order for this category
    const lastSubCategory = await SubCategory.findOne({
      where: {
        category_id,
      },
      order: [["sort_order", "DESC"]],
    });

    const nextSortOrder = lastSubCategory
      ? Number(lastSubCategory.sort_order) + 1
      : 1;

    const subCategory = await SubCategory.create({
      category_id,
      name,
      sort_order: nextSortOrder,
    });

    res.status(201).json({
      message: "SubCategory created successfully",
      subCategory,
    });
  } catch (error) {
    console.error(
      "CREATE SUBCATEGORY ERROR:",
      error
    );

    res.status(500).json({
      message: "Error creating SubCategory",
      error: error.message,
    });
  }
};

// =====================================================
// GET ALL
// =====================================================

const getSubCategories = async (req, res) => {
  try {
    const subCategories =
      await SubCategory.findAll({
        order: [
          ["category_id", "ASC"],
          ["sort_order", "ASC"],
        ],
      });

    res.status(200).json(subCategories);
  } catch (error) {
    console.error(
      "GET SUBCATEGORIES ERROR:",
      error
    );

    res.status(500).json({
      message: "Error fetching SubCategories",
      error: error.message,
    });
  }
};

// =====================================================
// GET BY CATEGORY
// =====================================================

const getSubCategoriesByCategory = async (
  req,
  res
) => {
  try {
    const { categoryId } = req.params;

    const subCategories =
      await SubCategory.findAll({
        where: {
          category_id: categoryId,
        },
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
      });

    // Direct array response
    res.status(200).json(subCategories);
  } catch (error) {
    console.error(
      "GET SUBCATEGORIES BY CATEGORY ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Error fetching SubCategories",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE
// =====================================================

const updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      category_id,
      name,
      sort_order,
    } = req.body;

    const subCategory =
      await SubCategory.findByPk(id);

    if (!subCategory) {
      return res.status(404).json({
        message: "SubCategory not found",
      });
    }

    await subCategory.update({
      category_id,
      name,
      sort_order:
        sort_order !== undefined
          ? Number(sort_order)
          : subCategory.sort_order,
    });

    res.status(200).json({
      message:
        "SubCategory updated successfully",
      subCategory,
    });
  } catch (error) {
    console.error(
      "UPDATE SUBCATEGORY ERROR:",
      error
    );

    res.status(500).json({
      message: "Error updating SubCategory",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE SORT ORDER
// =====================================================

const updateSubCategoryOrder = async (
  req,
  res
) => {
  try {
    const { subCategories } = req.body;

    if (!Array.isArray(subCategories)) {
      return res.status(400).json({
        message:
          "Invalid sub category order data",
      });
    }

    for (
      let index = 0;
      index < subCategories.length;
      index++
    ) {
      const item = subCategories[index];

      await SubCategory.update(
        {
          sort_order:
            item.sort_order !== undefined
              ? Number(item.sort_order)
              : index + 1,
        },
        {
          where: {
            id: item.id,
          },
        }
      );
    }

    res.status(200).json({
      message:
        "SubCategory order updated successfully",
    });
  } catch (error) {
    console.error(
      "UPDATE SUBCATEGORY ORDER ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Error updating SubCategory order",
      error: error.message,
    });
  }
};

// =====================================================
// DELETE
// =====================================================

const deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subCategory =
      await SubCategory.findByPk(id);

    if (!subCategory) {
      return res.status(404).json({
        message: "SubCategory not found",
      });
    }

    await subCategory.destroy();

    res.status(200).json({
      message:
        "SubCategory deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE SUBCATEGORY ERROR:",
      error
    );

    res.status(500).json({
      message: "Error deleting SubCategory",
      error: error.message,
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createSubCategory,
  getSubCategories,
  getSubCategoriesByCategory,
  updateSubCategory,
  updateSubCategoryOrder,
  deleteSubCategory,
};