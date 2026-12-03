import React, { useEffect, useState } from "react";

import {
  HiPencil,
  HiTrash,
  HiPlus,
  HiArrowPath,
} from "react-icons/hi2";

import {
  getItems,
  deleteItem,
  syncDefaultItems,
  updateItemAvailability,
  updateItemStock,
} from "./api";

import {
  food_list as staticFoodList,
} from "./assets/assets/frontend_assets/assets";

import "./AdminFoods.css";
import AdminBackButton from "./AdminBackButton";

const AdminFoods = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // GET STATIC IMAGE
  // =====================================================

  const getStaticImage = (foodName) => {
    if (!foodName) {
      return "";
    }

    const foundFood = staticFoodList.find(
      (food) =>
        String(food.name || "")
          .trim()
          .toLowerCase() ===
        String(foodName || "")
          .trim()
          .toLowerCase()
    );

    return foundFood?.image || "";
  };

  // =====================================================
  // IMAGE URL
  // =====================================================

  const getImageUrl = (image, foodName = "") => {
    let imageValue = image;

    if (!imageValue) {
      imageValue = getStaticImage(foodName);
    }

    if (!imageValue) {
      return "";
    }

    imageValue = String(imageValue).trim();

    if (imageValue.includes("cloudinary.com") || imageValue.includes("food_")) {
      const match = imageValue.match(/food_(\d+)\.png/);
      if (match) return `/images/foods/food_${match[1]}.png`;
    }

    if (
      imageValue.startsWith("http://") ||
      imageValue.startsWith("https://")
    ) {
      return imageValue;
    }

    if (imageValue.startsWith("data:image")) {
      return imageValue;
    }

    if (imageValue.startsWith("/assets/")) {
      return imageValue;
    }

    if (imageValue.startsWith("/src/")) {
      return imageValue;
    }

    if (imageValue.startsWith("/")) {
      return imageValue;
    }

    const cleanImage = imageValue.replace(/^\/+/, "");

    if (cleanImage.startsWith("uploads/")) {
      return `http://localhost:4000/${cleanImage}`;
    }

    return `http://localhost:4000/uploads/${cleanImage}`;
  };

  // =====================================================
  // CATEGORY NAME
  // =====================================================

  const getCategoryName = (item) => {
    return (
      item?.Category?.name ||
      item?.category?.name ||
      item?.category ||
      "-"
    );
  };

  // =====================================================
  // SUB CATEGORY NAME
  // =====================================================

  const getSubCategoryName = (item) => {
    return (
      item?.SubCategory?.name ||
      item?.subCategory?.name ||
      item?.sub_category?.name ||
      item?.subCategory ||
      "-"
    );
  };

  // =====================================================
  // REMOVE DUPLICATES
  // =====================================================

  const removeDuplicateFoods = (foodItems) => {
    const seen = new Set();

    return foodItems.filter((item) => {
      const nameKey = String(item?.name || "")
        .trim()
        .toLowerCase();

      const categoryKey = String(getCategoryName(item))
        .trim()
        .toLowerCase();

      const uniqueKey = `${nameKey}__${categoryKey}`;

      if (seen.has(uniqueKey)) {
        return false;
      }

      seen.add(uniqueKey);

      return true;
    });
  };

  // =====================================================
  // LOAD ITEMS
  // =====================================================

  const loadItems = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("=================================");
      console.log("LOADING DEFAULT FOOD ITEMS...");
      console.log("=================================");

      // =================================================
      // IMPORTANT
      // Sync default 32 items first
      // Backend will skip existing items
      // =================================================

      try {
        await syncDefaultItems(staticFoodList);

        console.log(
          "DEFAULT FOOD ITEMS SYNC COMPLETED"
        );
      } catch (syncError) {
        console.error(
          "DEFAULT FOOD SYNC ERROR:",
          syncError
        );

        // Do not stop page loading if sync fails
        console.log(
          "Trying to load existing database items..."
        );
      }

      // =================================================
      // GET ITEMS FROM DATABASE
      // =================================================

      const data = await getItems();

      console.log(
        "DATABASE FOOD ITEMS:",
        data
      );

      let backendItems = [];

      if (Array.isArray(data)) {
        backendItems = data;
      } else if (Array.isArray(data?.items)) {
        backendItems = data.items;
      }

      // =================================================
      // FORMAT ITEMS
      // =================================================

      const formattedItems = backendItems.map(
        (item) => {
          const staticImage =
            getStaticImage(item.name);

          return {
            ...item,

            id: String(item.id),

            image:
              item.image ||
              staticImage ||
              "",

            isStatic: false,
          };
        }
      );

      // =================================================
      // REMOVE DUPLICATES
      // =================================================

      const uniqueItems =
        removeDuplicateFoods(
          formattedItems
        );

      console.log(
        "TOTAL DATABASE ITEMS:",
        formattedItems.length
      );

      console.log(
        "TOTAL UNIQUE ITEMS:",
        uniqueItems.length
      );

      setItems(uniqueItems);

    } catch (err) {
      console.error(
        "GET FOOD ITEMS ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to load food items."
      );

      setItems([]);

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // PAGE LOAD
  // =====================================================

  useEffect(() => {
    loadItems();
  }, []);

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (item) => {
    const confirmDelete =
      window.confirm(
        `Are you sure you want to delete "${item.name}"?`
      );

    if (!confirmDelete) {
      return;
    }

    try {
      await deleteItem(item.id);

      alert(
        "Food item deleted successfully."
      );

      // Reload DB items
      await loadItems();

    } catch (err) {
      console.error(
        "DELETE FOOD ERROR:",
        err
      );

      alert(
        err.response?.data?.message ||
          "Failed to delete food item."
      );
    }
  };

  // =====================================================
  // ADD FOOD
  // =====================================================

  const handleAddFood = () => {
    window.location.href =
      "/add-food";
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = (item) => {
    if (!item?.id) {
      alert(
        "Food item ID not found."
      );

      return;
    }

    console.log(
      "EDIT FOOD:",
      item
    );

    window.location.href =
      `/admin/foods/${item.id}`;
  };

  // =====================================================
  // TOGGLE AVAILABILITY (AVAILABLE / UNAVAILABLE)
  // =====================================================

  const handleToggleAvailability = async (id, nextAvailability) => {
    try {
      await updateItemAvailability(id, nextAvailability);
      setItems((prev) =>
        prev.map((food) =>
          food.id === String(id)
            ? { ...food, availability: nextAvailability }
            : food
        )
      );
      window.dispatchEvent(new CustomEvent("refreshFoods"));
    } catch (err) {
      console.error("TOGGLE AVAILABILITY ERROR:", err);
      alert("Failed to update availability status.");
    }
  };

  // =====================================================
  // QUICK STOCK ADJUSTMENT
  // =====================================================

  const handleUpdateStock = async (id, nextStock) => {
    try {
      await updateItemStock(id, nextStock);
      setItems((prev) =>
        prev.map((food) =>
          food.id === String(id)
            ? { ...food, stock_quantity: nextStock }
            : food
        )
      );
      window.dispatchEvent(new CustomEvent("refreshFoods"));
    } catch (err) {
      console.error("UPDATE STOCK ERROR:", err);
      alert("Failed to update stock quantity.");
    }
  };

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = () => {
    if (!loading) {
      loadItems();
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="admin-foods-page">

      {/* BACK */}
      <AdminBackButton />

      {/* HEADER */}
      <div className="admin-foods-header">

        <div className="admin-foods-title-section">

          <h1>
            Food Items
          </h1>

          <p>
            Manage all food items
          </p>

        </div>

        <div className="admin-foods-actions">

          {/* REFRESH */}
          <button
            type="button"
            className="refresh-food-button"
            onClick={handleRefresh}
            disabled={loading}
          >
            <HiArrowPath />

            {loading
              ? "Loading..."
              : "Refresh"}
          </button>

          {/* ADD FOOD */}
          <button
            type="button"
            className="add-food-button"
            onClick={handleAddFood}
          >
            <HiPlus />

            Add Food
          </button>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="foods-error">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading ? (

        <div className="foods-loading">
          Loading food items...
        </div>

      ) : (

        <div className="foods-table-container">

          <table className="foods-table">

            <thead>

              <tr>

                <th>
                  #
                </th>

                <th>
                  Image
                </th>

                <th>
                  Food Name
                </th>

                <th>
                  Category
                </th>

                <th>
                  Sub Category
                </th>

                <th>
                  Price
                </th>

                <th>
                  Stock
                </th>

                <th>
                  Status
                </th>

                <th>
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {items.length === 0 ? (

                <tr>

                  <td
                    colSpan="9"
                    className="no-foods"
                  >
                    No food items found
                  </td>

                </tr>

              ) : (

                items.map(
                  (item, index) => {

                    const imageUrl =
                      getImageUrl(
                        item.image,
                        item.name
                      );

                    return (

                      <tr
                        key={item.id}
                      >

                        {/* NUMBER */}
                        <td>
                          {index + 1}
                        </td>

                        {/* IMAGE */}
                        <td>

                          {imageUrl ? (

                            <img
                              src={imageUrl}
                              alt={
                                item.name ||
                                "Food"
                              }
                              className="food-item-image"
                              onError={(e) => {

                                console.log(
                                  "IMAGE FAILED:",
                                  imageUrl
                                );

                                const fallbackImage =
                                  getStaticImage(
                                    item.name
                                  ) || `/images/foods/food_${((Number(item.id || 1) - 1) % 32) + 1}.png`;

                                if (
                                  fallbackImage &&
                                  e.currentTarget.src !==
                                    fallbackImage
                                ) {

                                  e.currentTarget.src =
                                    fallbackImage;

                                  return;
                                }

                                e.currentTarget.style.display =
                                  "none";
                              }}
                            />

                          ) : (

                            <div className="no-image">
                              No Image
                            </div>

                          )}

                        </td>

                        {/* FOOD NAME */}
                        <td className="food-name">
                          {item.name || "-"}
                        </td>

                        {/* CATEGORY */}
                        <td>
                          {getCategoryName(
                            item
                          )}
                        </td>

                        {/* SUB CATEGORY */}
                        <td>
                          {getSubCategoryName(
                            item
                          )}
                        </td>

                        {/* PRICE */}
                        <td className="food-price">

                          ₹
                          {Number(
                            item.price || 0
                          ).toFixed(2)}

                        </td>

                        {/* STOCK */}
                        <td>
                          <div className="stock-control-wrapper">
                            <button
                              type="button"
                              className="stock-btn"
                              title="Decrease stock"
                              onClick={() =>
                                handleUpdateStock(
                                  item.id,
                                  Math.max(
                                    0,
                                    Number(
                                      item.stock_quantity || 0
                                    ) - 1
                                  )
                                )
                              }
                            >
                              −
                            </button>
                            <span
                              className={
                                Number(
                                  item.stock_quantity || 0
                                ) <= 0
                                  ? "stock-qty zero"
                                  : "stock-qty"
                              }
                            >
                              {item.stock_quantity ?? 0}
                            </span>
                            <button
                              type="button"
                              className="stock-btn"
                              title="Increase stock"
                              onClick={() =>
                                handleUpdateStock(
                                  item.id,
                                  Number(
                                    item.stock_quantity || 0
                                  ) + 1
                                )
                              }
                            >
                              +
                            </button>
                          </div>
                          {Number(item.stock_quantity || 0) <= 0 && (
                            <span className="out-of-stock-pill">
                              Out of Stock
                            </span>
                          )}
                        </td>

                        {/* STATUS / AVAILABILITY */}
                        <td>
                          <button
                            type="button"
                            className={
                              item.availability === true ||
                              item.availability === 1 ||
                              item.availability === "true" ||
                              item.availability === "1"
                                ? "status-toggle-btn available"
                                : "status-toggle-btn unavailable"
                            }
                            onClick={() => {
                              const current =
                                item.availability === true ||
                                item.availability === 1 ||
                                item.availability === "true" ||
                                item.availability === "1";
                              handleToggleAvailability(
                                item.id,
                                !current
                              );
                            }}
                            title="Click to toggle Available / Unavailable"
                          >
                            <span className="status-dot"></span>
                            {item.availability === true ||
                            item.availability === 1 ||
                            item.availability === "true" ||
                            item.availability === "1"
                              ? "Available"
                              : "Unavailable"}
                          </button>
                        </td>

                        {/* ACTIONS */}
                        <td>

                          <div className="food-actions">

                            {/* EDIT */}
                            <button
                              type="button"
                              className="edit-food-button"
                              title="Edit Food"
                              onClick={() =>
                                handleEdit(
                                  item
                                )
                              }
                            >
                              <HiPencil />
                            </button>

                            {/* DELETE */}
                            <button
                              type="button"
                              className="delete-food-button"
                              title="Delete Food"
                              onClick={() =>
                                handleDelete(
                                  item
                                )
                              }
                            >
                              <HiTrash />
                            </button>

                          </div>

                        </td>

                      </tr>

                    );
                  }
                )

              )}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
};

export default AdminFoods;