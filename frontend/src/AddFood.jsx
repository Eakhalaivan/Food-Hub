import React, { useEffect, useRef, useState } from "react";

import {
  createItem,
  getItems,
  updateItem,
  deleteItem,
  getCategories,
  getSubCategories,
} from "./api";

import "./AddFood.css";

const MAX_IMAGES = 4;
const MAX_FILE_SIZE = 2 * 1024 * 1024;

const AddFood = () => {
  // =====================================================
  // ADD FOOD FORM
  // =====================================================

  const [formData, setFormData] = useState({
    category_id: "",
    sub_category_id: "",
    name: "",
    price: "",
    description: "",
    stock_quantity: "",
    availability: "true",
  });

  const [addImages, setAddImages] = useState([]);
  const [addImagePreviews, setAddImagePreviews] = useState([]);

  // =====================================================
  // DATA
  // =====================================================

  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  // =====================================================
  // EDIT FOOD
  // =====================================================

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFood, setEditingFood] = useState(null);

  const [editFormData, setEditFormData] = useState({
    category_id: "",
    sub_category_id: "",
    name: "",
    price: "",
    description: "",
    stock_quantity: 0,
    availability: "true",
  });

  const [editExistingImages, setEditExistingImages] = useState([]);
  const [editNewImages, setEditNewImages] = useState([]);
  const [editNewImagePreviews, setEditNewImagePreviews] =
    useState([]);

  // =====================================================
  // LOADING
  // =====================================================

  const [loading, setLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  // =====================================================
  // FILE INPUT
  // =====================================================

  const addFileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  // =====================================================
  // LOAD INITIAL DATA
  // =====================================================

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [foodResponse, categoryResponse] =
        await Promise.all([
          getItems(),
          getCategories(),
        ]);

      console.log("FOOD RESPONSE:", foodResponse);
      console.log("CATEGORY RESPONSE:", categoryResponse);

      // =================================================
      // FOODS
      // =================================================

      const foodList = Array.isArray(foodResponse)
        ? foodResponse
        : Array.isArray(foodResponse?.data)
        ? foodResponse.data
        : Array.isArray(foodResponse?.items)
        ? foodResponse.items
        : [];

      setFoods(foodList);

      // =================================================
      // CATEGORIES
      // =================================================

      const categoryList = Array.isArray(categoryResponse)
        ? categoryResponse
        : Array.isArray(categoryResponse?.data)
        ? categoryResponse.data
        : Array.isArray(categoryResponse?.categories)
        ? categoryResponse.categories
        : [];

      setCategories(categoryList);

      setSubCategories([]);
    } catch (error) {
      console.error("LOAD DATA ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Failed to load food data"
      );
    }
  };

  // =====================================================
  // LOAD SUB CATEGORIES
  // =====================================================

  const loadSubCategories = async (categoryId) => {
    if (!categoryId) {
      setSubCategories([]);
      return [];
    }

    try {
      const response = await getSubCategories(categoryId);

      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.subCategories)
        ? response.subCategories
        : Array.isArray(response?.subcategories)
        ? response.subcategories
        : [];

      setSubCategories(list);

      return list;
    } catch (error) {
      console.error(
        "GET SUB CATEGORIES ERROR:",
        error
      );

      setSubCategories([]);

      return [];
    }
  };

  // =====================================================
  // CATEGORY CHANGE
  // =====================================================

  const handleCategoryChange = async (e) => {
    const categoryId = e.target.value;

    setFormData((prev) => ({
      ...prev,
      category_id: categoryId,
      sub_category_id: "",
    }));

    if (!categoryId) {
      setSubCategories([]);
      return;
    }

    await loadSubCategories(categoryId);
  };

  // =====================================================
  // EDIT CATEGORY CHANGE
  // =====================================================

  const handleEditCategoryChange = async (e) => {
    const categoryId = e.target.value;

    setEditFormData((prev) => ({
      ...prev,
      category_id: categoryId,
      sub_category_id: "",
    }));

    if (!categoryId) {
      setSubCategories([]);
      return;
    }

    await loadSubCategories(categoryId);
  };

  // =====================================================
  // FILE VALIDATION
  // =====================================================

  const validateFile = (file) => {
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert(
        `${file.name} is not supported.\nUse PNG, JPG, JPEG or WEBP.`
      );

      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert(
        `${file.name} is larger than 2MB.\nPlease select an image below 2MB.`
      );

      return false;
    }

    return true;
  };

  // =====================================================
  // ADD IMAGES
  // =====================================================

  const handleAddImages = (e) => {
    const selectedFiles = Array.from(
      e.target.files || []
    );

    if (!selectedFiles.length) {
      return;
    }

    const validFiles =
      selectedFiles.filter(validateFile);

    if (!validFiles.length) {
      e.target.value = "";
      return;
    }

    const availableSlots =
      MAX_IMAGES - addImages.length;

    if (availableSlots <= 0) {
      alert(
        `Maximum ${MAX_IMAGES} images are allowed.`
      );

      e.target.value = "";
      return;
    }

    const filesToAdd = validFiles.slice(
      0,
      availableSlots
    );

    if (validFiles.length > availableSlots) {
      alert(
        `Only ${availableSlots} more image(s) can be added.`
      );
    }

    const updatedFiles = [
      ...addImages,
      ...filesToAdd,
    ];

    setAddImages(updatedFiles);

    setAddImagePreviews(
      updatedFiles.map((file) =>
        URL.createObjectURL(file)
      )
    );

    e.target.value = "";
  };

  // =====================================================
  // REMOVE ADD IMAGE
  // =====================================================

  const removeAddImage = (index) => {
    const updatedFiles = addImages.filter(
      (_, i) => i !== index
    );

    setAddImages(updatedFiles);

    setAddImagePreviews(
      updatedFiles.map((file) =>
        URL.createObjectURL(file)
      )
    );
  };

  // =====================================================
  // STOCK VALIDATION
  // =====================================================

  const isValidStock = (value) => {
    if (
      value === "" ||
      value === null ||
      value === undefined
    ) {
      return false;
    }

    const number = Number(value);

    return (
      Number.isInteger(number) &&
      number >= 0
    );
  };

  // =====================================================
  // ADD FOOD
  // =====================================================

  const handleAddFood = async (e) => {
    e.preventDefault();

    if (!formData.category_id) {
      alert("Please select a category.");
      return;
    }

    if (!formData.sub_category_id) {
      alert("Please select a sub category.");
      return;
    }

    if (!formData.name.trim()) {
      alert("Please enter food name.");
      return;
    }

    if (!formData.price) {
      alert("Please enter food price.");
      return;
    }

    if (!isValidStock(formData.stock_quantity)) {
      alert(
        "Please enter a valid stock quantity."
      );
      return;
    }

    if (!addImages.length) {
      alert(
        "Please select at least one food image."
      );
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      data.append(
        "category_id",
        String(formData.category_id)
      );

      data.append(
        "sub_category_id",
        String(formData.sub_category_id)
      );

      data.append(
        "name",
        formData.name.trim()
      );

      data.append(
        "price",
        String(formData.price)
      );

      data.append(
        "description",
        formData.description.trim()
      );

      // =================================================
      // ADMIN STOCK
      // =================================================

      data.append(
        "stock_quantity",
        String(
          Number(formData.stock_quantity)
        )
      );

      // =================================================
      // ADMIN AVAILABILITY
      // =================================================

      data.append(
        "availability",
        String(formData.availability)
      );

      // =================================================
      // IMAGES
      // =================================================

      addImages.forEach((file) => {
        data.append("images", file);
      });

      console.log(
        "ADDING FOOD:",
        Object.fromEntries(data.entries())
      );

      await createItem(data);

      alert(
        "Food added successfully! 🎉"
      );

      // =================================================
      // RESET
      // =================================================

      setFormData({
        category_id: "",
        sub_category_id: "",
        name: "",
        price: "",
        description: "",
        stock_quantity: "",
        availability: "true",
      });

      setSubCategories([]);

      setAddImages([]);
      setAddImagePreviews([]);

      if (addFileInputRef.current) {
        addFileInputRef.current.value = "";
      }

      await loadData();
    } catch (error) {
      console.error(
        "ADD FOOD ERROR:",
        error
      );

      console.error(
        "SERVER RESPONSE:",
        error?.response?.data
      );

      alert(
        error?.response?.data?.message ||
          "Failed to add food."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // GET FOOD IMAGES
  // =====================================================

  const getFoodImages = (food) => {
    let images = [];

    if (Array.isArray(food?.images)) {
      images = food.images;
    } else if (
      typeof food?.images === "string"
    ) {
      try {
        const parsed = JSON.parse(
          food.images
        );

        if (Array.isArray(parsed)) {
          images = parsed;
        }
      } catch (error) {
        images = [];
      }
    }

    if (
      images.length === 0 &&
      food?.image
    ) {
      images = [food.image];
    }

    return images.filter(
      (img) =>
        typeof img === "string" &&
        img.trim() !== ""
    );
  };

  // =====================================================
  // IMAGE URL
  // =====================================================

  const getImageUrl = (image) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    if (
      image.startsWith("/assets/") ||
      image.startsWith("/src/")
    ) {
      return image;
    }

    return `http://localhost:4000/${image.replace(
      /^\/+/,
      ""
    )}`;
  };

  // =====================================================
  // OPEN EDIT MODAL
  // =====================================================

  const openEditModal = async (food) => {
    const images = getFoodImages(food);

    const categoryId =
      food.category_id ?? "";

    const subCategoryId =
      food.sub_category_id ?? "";

    setEditingFood(food);

    setEditFormData({
      category_id: categoryId,
      sub_category_id: subCategoryId,
      name: food.name ?? "",
      price: food.price ?? "",
      description:
        food.description ?? "",

      stock_quantity:
        food.stock_quantity !== undefined &&
        food.stock_quantity !== null
          ? Number(food.stock_quantity)
          : 0,

      // =================================================
      // ADMIN AVAILABILITY
      // =================================================

      availability:
        food.availability === true ||
        food.availability === 1 ||
        food.availability === "true"
          ? "true"
          : "false",
    });

    setEditExistingImages(images);
    setEditNewImages([]);
    setEditNewImagePreviews([]);

    setShowEditModal(true);

    if (categoryId) {
      const list =
        await loadSubCategories(categoryId);

      const exists = list.some(
        (sub) =>
          String(sub.id) ===
          String(subCategoryId)
      );

      if (!exists) {
        setEditFormData((prev) => ({
          ...prev,
          sub_category_id: "",
        }));
      }
    }
  };

  // =====================================================
  // CLOSE EDIT MODAL
  // =====================================================

  const closeEditModal = () => {
    setShowEditModal(false);

    setEditingFood(null);

    setEditExistingImages([]);

    setEditNewImages([]);

    setEditNewImagePreviews([]);

    if (editFileInputRef.current) {
      editFileInputRef.current.value = "";
    }
  };

  // =====================================================
  // REMOVE EXISTING IMAGE
  // =====================================================

  const removeExistingImage = (index) => {
    setEditExistingImages((prev) =>
      prev.filter(
        (_, i) => i !== index
      )
    );
  };

  // =====================================================
  // ADD NEW EDIT IMAGES
  // =====================================================

  const handleEditNewImages = (e) => {
    const selectedFiles = Array.from(
      e.target.files || []
    );

    if (!selectedFiles.length) {
      return;
    }

    const validFiles =
      selectedFiles.filter(
        validateFile
      );

    if (!validFiles.length) {
      e.target.value = "";
      return;
    }

    const currentTotal =
      editExistingImages.length +
      editNewImages.length;

    const availableSlots =
      MAX_IMAGES - currentTotal;

    if (availableSlots <= 0) {
      alert(
        `Maximum ${MAX_IMAGES} images are allowed.`
      );

      e.target.value = "";
      return;
    }

    const filesToAdd =
      validFiles.slice(
        0,
        availableSlots
      );

    if (
      validFiles.length >
      availableSlots
    ) {
      alert(
        `Only ${availableSlots} more image(s) can be added.`
      );
    }

    const updatedFiles = [
      ...editNewImages,
      ...filesToAdd,
    ];

    setEditNewImages(
      updatedFiles
    );

    setEditNewImagePreviews(
      updatedFiles.map((file) =>
        URL.createObjectURL(file)
      )
    );

    e.target.value = "";
  };

  // =====================================================
  // REMOVE NEW EDIT IMAGE
  // =====================================================

  const removeEditNewImage = (index) => {
    const updatedFiles =
      editNewImages.filter(
        (_, i) => i !== index
      );

    setEditNewImages(
      updatedFiles
    );

    setEditNewImagePreviews(
      updatedFiles.map((file) =>
        URL.createObjectURL(file)
      )
    );
  };

  // =====================================================
  // UPDATE FOOD
  // =====================================================

  const handleUpdateFood = async (e) => {
    e.preventDefault();

    if (!editingFood) {
      return;
    }

    if (!editFormData.category_id) {
      alert("Please select a category.");
      return;
    }

    if (!editFormData.sub_category_id) {
      alert("Please select a sub category.");
      return;
    }

    if (!editFormData.name.trim()) {
      alert("Please enter food name.");
      return;
    }

    if (!editFormData.price) {
      alert("Please enter food price.");
      return;
    }

    if (
      !isValidStock(
        editFormData.stock_quantity
      )
    ) {
      alert(
        "Please enter a valid stock quantity."
      );
      return;
    }

    const totalImages =
      editExistingImages.length +
      editNewImages.length;

    if (totalImages === 0) {
      alert(
        "Food must have at least one image."
      );
      return;
    }

    if (totalImages > MAX_IMAGES) {
      alert(
        `Maximum ${MAX_IMAGES} images are allowed.`
      );
      return;
    }

    try {
      setEditLoading(true);

      const data = new FormData();

      data.append(
        "category_id",
        String(
          editFormData.category_id
        )
      );

      data.append(
        "sub_category_id",
        String(
          editFormData.sub_category_id
        )
      );

      data.append(
        "name",
        editFormData.name.trim()
      );

      data.append(
        "price",
        String(
          editFormData.price
        )
      );

      data.append(
        "description",
        editFormData.description.trim()
      );

      // =================================================
      // ADMIN STOCK
      // =================================================

      data.append(
        "stock_quantity",
        String(
          Number(
            editFormData.stock_quantity
          )
        )
      );

      // =================================================
      // ADMIN AVAILABILITY
      // =================================================

      data.append(
        "availability",
        String(
          editFormData.availability
        )
      );

      // =================================================
      // EXISTING IMAGES
      // =================================================

      data.append(
        "existingImages",
        JSON.stringify(
          editExistingImages
        )
      );

      // =================================================
      // NEW IMAGES
      // =================================================

      editNewImages.forEach(
        (file) => {
          data.append(
            "images",
            file
          );
        }
      );

      console.log(
        "UPDATING FOOD:",
        Object.fromEntries(data.entries())
      );

      await updateItem(
        editingFood.id,
        data
      );

      alert(
        "Food updated successfully! 🎉"
      );

      closeEditModal();

      await loadData();
    } catch (error) {
      console.error(
        "UPDATE FOOD ERROR:",
        error
      );

      console.error(
        "SERVER RESPONSE:",
        error?.response?.data
      );

      alert(
        error?.response?.data?.message ||
          "Failed to update food."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // =====================================================
  // DELETE FOOD
  // =====================================================

  const handleDeleteFood = async (id) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this food?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteItem(id);

      alert(
        "Food deleted successfully!"
      );

      await loadData();
    } catch (error) {
      console.error(
        "DELETE FOOD ERROR:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Failed to delete food."
      );
    }
  };

  // =====================================================
  // CATEGORY NAME
  // =====================================================

  const getCategoryName = (categoryId) => {
    const category =
      categories.find(
        (item) =>
          String(item.id) ===
          String(categoryId)
      );

    return category?.name || "-";
  };

  // =====================================================
  // SUB CATEGORY NAME
  // =====================================================

  const getSubCategoryName = (
    subCategoryId,
    food = null
  ) => {
    if (
      food?.SubCategory?.name
    ) {
      return food.SubCategory.name;
    }

    if (
      food?.subCategory?.name
    ) {
      return food.subCategory.name;
    }

    const subCategory =
      subCategories.find(
        (item) =>
          String(item.id) ===
          String(subCategoryId)
      );

    return (
      subCategory?.name ||
      subCategory?.sub_category_name ||
      "-"
    );
  };

  // =====================================================
  // AVAILABILITY
  // =====================================================

  const getAvailability = (food) => {
    return (
      food?.availability === true ||
      food?.availability === 1 ||
      food?.availability === "true"
    );
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="add-food-page">

      {/* =================================================
          ADD FOOD
      ================================================= */}

      <div className="add-food-card">

        <div className="add-food-header">
          <div>
            <h2>Add Food</h2>

            <p>
              Add a new food item with
              up to 4 images
            </p>
          </div>
        </div>

        <form onSubmit={handleAddFood}>

          <div className="form-grid">

            {/* CATEGORY */}

            <div className="form-group">
              <label>Category</label>

              <select
                value={
                  formData.category_id
                }
                onChange={
                  handleCategoryChange
                }
              >
                <option value="">
                  Select Category
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* SUB CATEGORY */}

            <div className="form-group">
              <label>
                Sub Category
              </label>

              <select
                value={
                  formData.sub_category_id
                }
                onChange={(e) =>
                  setFormData(
                    (prev) => ({
                      ...prev,
                      sub_category_id:
                        e.target.value,
                    })
                  )
                }
                disabled={
                  !formData.category_id
                }
              >
                <option value="">
                  Select Sub Category
                </option>

                {subCategories.map(
                  (subCategory) => (
                    <option
                      key={subCategory.id}
                      value={subCategory.id}
                    >
                      {
                        subCategory.name ||
                        subCategory.sub_category_name
                      }
                    </option>
                  )
                )}
              </select>

              {formData.category_id &&
                subCategories.length ===
                  0 && (
                  <small
                    style={{
                      color: "#e53935",
                    }}
                  >
                    No sub categories
                    found for this
                    category.
                  </small>
                )}
            </div>

            {/* FOOD NAME */}

            <div className="form-group">
              <label>
                Food Name
              </label>

              <input
                type="text"
                placeholder="Enter food name"
                value={
                  formData.name
                }
                onChange={(e) =>
                  setFormData(
                    (prev) => ({
                      ...prev,
                      name:
                        e.target.value,
                    })
                  )
                }
              />
            </div>

            {/* PRICE */}

            <div className="form-group">
              <label>
                Price
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter price"
                value={
                  formData.price
                }
                onChange={(e) =>
                  setFormData(
                    (prev) => ({
                      ...prev,
                      price:
                        e.target.value,
                    })
                  )
                }
              />
            </div>

            {/* STOCK */}

            <div className="form-group">
              <label>
                Stock Quantity
              </label>

              <input
                type="number"
                min="0"
                step="1"
                placeholder="Enter stock quantity"
                value={
                  formData.stock_quantity
                }
                onChange={(e) =>
                  setFormData(
                    (prev) => ({
                      ...prev,
                      stock_quantity:
                        e.target.value,
                    })
                  )
                }
              />

              <small
                style={{
                  color: "#777",
                }}
              >
                Enter available stock quantity
              </small>
            </div>

            {/* =================================================
                AVAILABILITY
            ================================================= */}

            <div className="form-group">

              <label>
                Availability
              </label>

              <select
                value={
                  formData.availability
                }
                onChange={(e) =>
                  setFormData(
                    (prev) => ({
                      ...prev,
                      availability:
                        e.target.value,
                    })
                  )
                }
              >
                <option value="true">
                  Available
                </option>

                <option value="false">
                  Not Available
                </option>
              </select>

              <small
                style={{
                  color: "#777",
                }}
              >
                Admin can change availability
              </small>

            </div>

          </div>

          {/* DESCRIPTION */}

          <div className="form-group">
            <label>
              Description
            </label>

            <textarea
              rows="4"
              placeholder="Enter food description"
              value={
                formData.description
              }
              onChange={(e) =>
                setFormData(
                  (prev) => ({
                    ...prev,
                    description:
                      e.target.value,
                  })
                )
              }
            />
          </div>

          {/* IMAGES */}

          <div className="form-group">

            <label>
              Food Images

              <span className="image-limit">
                {" "}
                (
                {
                  addImages.length
                }
                /{MAX_IMAGES})
              </span>
            </label>

            <div className="image-upload-area">

              <button
                type="button"
                className="upload-image-btn"
                onClick={() =>
                  addFileInputRef.current?.click()
                }
                disabled={
                  addImages.length >=
                  MAX_IMAGES
                }
              >
                + Add Images
              </button>

              <input
                ref={
                  addFileInputRef
                }
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                multiple
                hidden
                onChange={
                  handleAddImages
                }
              />

              <p>
                PNG, JPG, JPEG,
                WEBP • Max 2MB
                each • Maximum 4
                images
              </p>

            </div>

            {addImagePreviews.length >
              0 && (
              <div className="image-preview-grid">

                {addImagePreviews.map(
                  (
                    preview,
                    index
                  ) => (
                    <div
                      className="image-preview-item"
                      key={`${preview}-${index}`}
                    >

                      <img
                        src={preview}
                        alt={`Preview ${
                          index + 1
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeAddImage(
                            index
                          )
                        }
                      >
                        ×
                      </button>

                      <span>
                        Image{" "}
                        {index + 1}
                      </span>

                    </div>
                  )
                )}

              </div>
            )}

          </div>

          <button
            type="submit"
            className="add-food-submit"
            disabled={loading}
          >
            {loading
              ? "Adding Food..."
              : "Add Food"}
          </button>

        </form>
      </div>

      {/* =================================================
          FOOD LIST
      ================================================= */}

      <div className="food-list-card">

        <div className="food-list-header">

          <div>
            <h2>Food Items</h2>

            <p>
              Manage your food items,
              stock and availability
            </p>
          </div>

          <span className="food-count">
            {foods.length} Items
          </span>

        </div>

        <div className="food-table-wrapper">

          <table className="food-table">

            <thead>
              <tr>
                <th>Image</th>
                <th>Restaurant</th>
                <th>Name</th>
                <th>Category</th>
                <th>Sub Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Availability</th>
                <th>Images</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {foods.length === 0 ? (
                <tr>
                  <td
                    colSpan="10"
                    className="empty-foods"
                  >
                    No food items
                    found.
                  </td>
                </tr>
              ) : (
                foods.map((food) => {

                  const images =
                    getFoodImages(food);

                  const stock =
                    Number(
                      food.stock_quantity || 0
                    );

                  const available =
                    getAvailability(
                      food
                    );

                  return (
                    <tr key={food.id}>

                      {/* IMAGE */}

                      <td>
                        {images.length >
                        0 ? (
                          <img
                            src={getImageUrl(
                              images[0]
                            )}
                            alt={
                              food.name
                            }
                            className="food-table-image"
                          />
                        ) : (
                          <div className="no-image">
                            No Image
                          </div>
                        )}
                      </td>

                      {/* RESTAURANT */}

                      <td>
                        <strong>
                          {
                            food.restaurant_name ||
                            "Tomato Restaurant"
                          }
                        </strong>
                      </td>

                      {/* NAME */}

                      <td>
                        <strong>
                          {food.name}
                        </strong>
                      </td>

                      {/* CATEGORY */}

                      <td>
                        {getCategoryName(
                          food.category_id
                        )}
                      </td>

                      {/* SUB CATEGORY */}

                      <td>
                        {getSubCategoryName(
                          food.sub_category_id,
                          food
                        )}
                      </td>

                      {/* PRICE */}

                      <td>
                        ₹
                        {Number(
                          food.price
                        ).toFixed(2)}
                      </td>

                      {/* STOCK */}

                      <td>
                        <span
                          className="stock-badge"
                          style={{
                            fontWeight: "700",
                          }}
                        >
                          {stock}
                        </span>
                      </td>

                      {/* AVAILABILITY */}

                      <td>

                        <span
                          className={
                            available
                              ? "availability-badge available"
                              : "availability-badge unavailable"
                          }
                        >
                          {available
                            ? "Available"
                            : "Not Available"}
                        </span>

                      </td>

                      {/* IMAGE COUNT */}

                      <td>
                        <span className="image-count-badge">
                          {
                            images.length
                          }
                          /4
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div className="food-actions">

                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() =>
                              openEditModal(
                                food
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              handleDeleteFood(
                                food.id
                              )
                            }
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* =================================================
          EDIT MODAL
      ================================================= */}

      {showEditModal && (
        <div
          className="edit-modal-overlay"
          onClick={
            closeEditModal
          }
        >

          <div
            className="edit-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="edit-modal-header">

              <div>
                <h2>
                  Edit Food
                </h2>

                <p>
                  Update food details,
                  stock and availability
                </p>
              </div>

              <button
                type="button"
                className="close-modal-btn"
                onClick={
                  closeEditModal
                }
              >
                ×
              </button>

            </div>

            <form
              onSubmit={
                handleUpdateFood
              }
            >

              <div className="form-grid">

                {/* CATEGORY */}

                <div className="form-group">

                  <label>
                    Category
                  </label>

                  <select
                    value={
                      editFormData.category_id
                    }
                    onChange={
                      handleEditCategoryChange
                    }
                  >
                    <option value="">
                      Select Category
                    </option>

                    {categories.map(
                      (category) => (
                        <option
                          key={
                            category.id
                          }
                          value={
                            category.id
                          }
                        >
                          {
                            category.name
                          }
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* SUB CATEGORY */}

                <div className="form-group">

                  <label>
                    Sub Category
                  </label>

                  <select
                    value={
                      editFormData.sub_category_id
                    }
                    onChange={(e) =>
                      setEditFormData(
                        (prev) => ({
                          ...prev,
                          sub_category_id:
                            e.target.value,
                        })
                      )
                    }
                    disabled={
                      !editFormData.category_id
                    }
                  >
                    <option value="">
                      Select Sub Category
                    </option>

                    {subCategories.map(
                      (
                        subCategory
                      ) => (
                        <option
                          key={
                            subCategory.id
                          }
                          value={
                            subCategory.id
                          }
                        >
                          {
                            subCategory.name ||
                            subCategory.sub_category_name
                          }
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* FOOD NAME */}

                <div className="form-group">

                  <label>
                    Food Name
                  </label>

                  <input
                    type="text"
                    value={
                      editFormData.name
                    }
                    onChange={(e) =>
                      setEditFormData(
                        (prev) => ({
                          ...prev,
                          name:
                            e.target.value,
                        })
                      )
                    }
                  />

                </div>

                {/* PRICE */}

                <div className="form-group">

                  <label>
                    Price
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      editFormData.price
                    }
                    onChange={(e) =>
                      setEditFormData(
                        (prev) => ({
                          ...prev,
                          price:
                            e.target.value,
                        })
                      )
                    }
                  />

                </div>

                {/* STOCK */}

                <div className="form-group">

                  <label>
                    Stock Quantity
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      editFormData.stock_quantity
                    }
                    onChange={(e) =>
                      setEditFormData(
                        (prev) => ({
                          ...prev,
                          stock_quantity:
                            e.target.value,
                        })
                      )
                    }
                  />

                </div>

                {/* =================================================
                    EDIT AVAILABILITY
                ================================================= */}

                <div className="form-group">

                  <label>
                    Availability
                  </label>

                  <select
                    value={
                      editFormData.availability
                    }
                    onChange={(e) =>
                      setEditFormData(
                        (prev) => ({
                          ...prev,
                          availability:
                            e.target.value,
                        })
                      )
                    }
                  >

                    <option value="true">
                      Available
                    </option>

                    <option value="false">
                      Not Available
                    </option>

                  </select>

                  <small
                    style={{
                      color: "#777",
                    }}
                  >
                    Admin can change availability
                  </small>

                </div>

              </div>

              {/* DESCRIPTION */}

              <div className="form-group">

                <label>
                  Description
                </label>

                <textarea
                  rows="4"
                  value={
                    editFormData.description
                  }
                  onChange={(e) =>
                    setEditFormData(
                      (prev) => ({
                        ...prev,
                        description:
                          e.target.value,
                      })
                    )
                  }
                />

              </div>

              {/* EDIT IMAGES */}

              <div className="form-group">

                <label>
                  Food Images

                  <span className="image-limit">
                    {" "}
                    (
                    {
                      editExistingImages.length +
                      editNewImages.length
                    }
                    /{MAX_IMAGES})
                  </span>
                </label>

                <div className="edit-images-grid">

                  {/* EXISTING IMAGES */}

                  {editExistingImages.map(
                    (
                      image,
                      index
                    ) => (
                      <div
                        className="edit-image-card"
                        key={`old-${image}-${index}`}
                      >

                        <img
                          src={getImageUrl(
                            image
                          )}
                          alt={`Food ${
                            index + 1
                          }`}
                        />

                        {index === 0 && (
                          <span className="main-image-badge">
                            Main Image
                          </span>
                        )}

                        <button
                          type="button"
                          className="remove-image-btn"
                          onClick={() =>
                            removeExistingImage(
                              index
                            )
                          }
                        >
                          ×
                        </button>

                      </div>
                    )
                  )}

                  {/* NEW IMAGES */}

                  {editNewImagePreviews.map(
                    (
                      preview,
                      index
                    ) => (
                      <div
                        className="edit-image-card"
                        key={`new-${preview}-${index}`}
                      >

                        <img
                          src={preview}
                          alt={`New ${
                            index + 1
                          }`}
                        />

                        <span className="new-image-badge">
                          New Image
                        </span>

                        <button
                          type="button"
                          className="remove-image-btn"
                          onClick={() =>
                            removeEditNewImage(
                              index
                            )
                          }
                        >
                          ×
                        </button>

                      </div>
                    )
                  )}

                  {/* ADD IMAGE */}

                  {editExistingImages.length +
                    editNewImages.length <
                    MAX_IMAGES && (
                    <div
                      className="add-more-image-box"
                      onClick={() =>
                        editFileInputRef.current?.click()
                      }
                    >
                      <div className="plus-icon">
                        +
                      </div>

                      <span>
                        Add Image
                      </span>
                    </div>
                  )}

                </div>

                <input
                  ref={
                    editFileInputRef
                  }
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  multiple
                  hidden
                  onChange={
                    handleEditNewImages
                  }
                />

                <p className="image-help-text">
                  PNG, JPG, JPEG,
                  WEBP • Max 2MB
                  each • Maximum 4
                  images
                </p>

              </div>

              {/* ACTIONS */}

              <div className="edit-modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={
                    closeEditModal
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-edit-btn"
                  disabled={
                    editLoading
                  }
                >
                  {editLoading
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AddFood;