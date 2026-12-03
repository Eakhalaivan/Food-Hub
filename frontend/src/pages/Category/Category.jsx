import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Category.css";
import FoodItem from "../../components/FoodItem/FoodItem";
import { getItems, getCategories } from "../../api";
import { food_list as staticFoodList } from "../../assets/assets/frontend_assets/assets";

/* =====================================
   ALL CATEGORIES LIST FOR SWITCHER
===================================== */
const ALL_CATEGORIES = [
  { id: "all", name: "All Dishes", icon: "🍽️" },
  { id: "salad", name: "Salad", icon: "🥗" },
  { id: "rolls", name: "Rolls", icon: "🌯" },
  { id: "deserts", name: "Deserts", icon: "🍨" },
  { id: "sandwich", name: "Sandwich", icon: "🥪" },
  { id: "cake", name: "Cake", icon: "🍰" },
  { id: "pureveg", name: "Pure Veg", icon: "🌱" },
  { id: "pasta", name: "Pasta", icon: "🍝" },
  { id: "noodles", name: "Noodles", icon: "🍜" },
  { id: "biryani", name: "Biryani", icon: "🍗" },
  { id: "southindian", name: "South Indian", icon: "🍛" },
  { id: "burgers", name: "Burgers", icon: "🍔" },
];

/* =====================================
   CATEGORY ID MAP
===================================== */
const categoryIdMap = {
  salad: 1,
  rolls: 2,
  deserts: 3,
  dessert: 3,
  sandwich: 4,
  cake: 5,
  pureveg: 6,
  veg: 6,
  pasta: 7,
  noodles: 8,
  biryani: 9,
  southindian: 10,
  burgers: 11,
  burger: 11,
  nonveg: 12,
  nonvegetarian: 12,
};

/* =====================================
   NORMALIZE CATEGORY
===================================== */
const normalizeCategory = (value) => {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/-/g, "")
    .replace(/_/g, "");
};

/* =====================================
   FALLBACK STATIC ITEMS
===================================== */
const fallbackItems = (staticFoodList || []).map((it) => ({
  ...it,
  id: String(it._id || it.id),
  availability: true,
  stock_quantity: 50,
}));

/* =====================================
   IMAGE RESOLVER
===================================== */
const getFoodImage = (food) => {
  if (Array.isArray(food?.images) && food.images.length > 0) {
    return food.images[0];
  }
  if (typeof food?.images === "string") {
    try {
      const parsed = JSON.parse(food.images);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed[0];
      }
    } catch {
      return food.images;
    }
  }
  return food?.image || food?.image_url || food?.imageUrl || "";
};

/* =====================================
   STOCK → AVAILABILITY
===================================== */
const getFoodAvailability = (food) => {
  if (food?.availability !== undefined) {
    return Boolean(food.availability);
  }
  const stock = Number(food?.stock_quantity ?? food?.stock);
  if (Number.isFinite(stock)) {
    return stock > 0;
  }
  return true;
};

/* =====================================
   CATEGORY COMPONENT
===================================== */
const Category = () => {
  const { category } = useParams();
  const navigate = useNavigate();

  const [items, setItems] = useState(() => fallbackItems);
  const [categories, setCategories] = useState(() => ALL_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState("");

  /* ===================================
     LOAD DATA WITH FALLBACK
  =================================== */
  useEffect(() => {
    loadData();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [category]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [itemsResponse, categoriesResponse] = await Promise.allSettled([
        getItems(),
        getCategories(),
      ]);

      const itemList =
        itemsResponse.status === "fulfilled" && Array.isArray(itemsResponse.value)
          ? itemsResponse.value
          : itemsResponse.status === "fulfilled" && itemsResponse.value?.items
          ? itemsResponse.value.items
          : [];

      const categoryList =
        categoriesResponse.status === "fulfilled" && Array.isArray(categoriesResponse.value)
          ? categoriesResponse.value
          : categoriesResponse.status === "fulfilled" && categoriesResponse.value?.categories
          ? categoriesResponse.value.categories
          : [];

      setItems(itemList.length > 0 ? itemList : fallbackItems);
      setCategories(categoryList.length > 0 ? categoryList : ALL_CATEGORIES);
    } catch (error) {
      console.warn("CATEGORY PAGE: Using resilient fallback catalog", error);
      setItems(fallbackItems);
      setCategories(ALL_CATEGORIES);
    } finally {
      setLoading(false);
    }
  };

  /* ===================================
     CURRENT CATEGORY NAME
  =================================== */
  const currentCategoryName = decodeURIComponent(category || "All");

  /* ===================================
     FIND CATEGORY
  =================================== */
  const currentCategory = categories.find(
    (cat) => normalizeCategory(cat.name) === normalizeCategory(currentCategoryName)
  );

  const currentCategoryId =
    currentCategory?.id ||
    categoryIdMap[normalizeCategory(currentCategoryName)];

  /* ===================================
     FILTER FOOD ITEMS
  =================================== */
  const categoryFoodItems = items.filter((food) => {
    const target = normalizeCategory(currentCategoryName);

    // If "All" or "Menu" or empty, match everything
    const matchesCategory = (() => {
      if (!target || target === "all" || target === "alldishes" || target === "menu") {
        return true;
      }

      // 1. By direct category string
      const foodCatName = normalizeCategory(food.category || food.Category?.name || "");
      if (foodCatName && (foodCatName === target || foodCatName.includes(target) || target.includes(foodCatName))) {
        return true;
      }

      // 2. By category ID
      if (currentCategoryId) {
        const foodCategoryId = food.category_id ?? food.categoryId ?? food.Category?.id ?? food.category?.id;
        if (Number(foodCategoryId) === Number(currentCategoryId)) {
          return true;
        }
      }

      // 3. By food name keywords
      const foodName = normalizeCategory(food.name || "");
      if (foodName.includes(target)) {
        return true;
      }

      return false;
    })();

    if (!matchesCategory) return false;

    // Search filter within category
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase().trim();
      const nameMatch = (food.name || "").toLowerCase().includes(q);
      const descMatch = (food.description || "").toLowerCase().includes(q);
      return nameMatch || descMatch;
    }

    return true;
  });

  /* ===================================
     REMOVE DUPLICATE IDs
  =================================== */
  const uniqueCategoryFoodItems = [];
  const usedIds = new Set();

  categoryFoodItems.forEach((food) => {
    const foodId = food.id ?? food._id;
    if (!foodId) return;
    const id = String(foodId);
    if (!usedIds.has(id)) {
      usedIds.add(id);
      uniqueCategoryFoodItems.push(food);
    }
  });

  return (
    <div className="category-page">
      {/* TOP NAVIGATION / BREADCRUMB BAR */}
      <div className="category-top-nav-bar">
        <button
          type="button"
          className="category-back-btn"
          onClick={() => navigate("/")}
          title="Return to FoodHub Store"
        >
          <span>← Back to FoodHub</span>
        </button>

        <div className="category-breadcrumb-trail">
          <span className="crumb-link" onClick={() => navigate("/")}>Home</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-link" onClick={() => navigate("/category/All")}>Categories</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-active">{currentCategoryName}</span>
        </div>
      </div>

      {/* =================================
          HERO SECTION
      ================================= */}
      <section className="category-hero">
        <div className="category-hero-content">
          <div className="category-eyebrow">
            <span />
            EXPLORE OUR MENU
            <span />
          </div>

          <h1>
            Delicious <strong>{currentCategoryName === "All" ? "Cuisines" : currentCategoryName}</strong> for You
          </h1>

          <p>
            Browse fresh, chef-curated dishes prepared to order and delivered in 25 minutes.
          </p>

          {/* INTERACTIVE CATEGORY SWITCHER PILLS */}
          <div className="category-switcher-pills">
            {ALL_CATEGORIES.map((cat) => {
              const isSelected =
                (cat.name === "All Dishes" && (currentCategoryName === "Menu" || currentCategoryName === "All")) ||
                normalizeCategory(cat.name) === normalizeCategory(currentCategoryName);

              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-pill-btn ${isSelected ? "active" : ""}`}
                  onClick={() =>
                    navigate(`/category/${encodeURIComponent(cat.name === "All Dishes" ? "All" : cat.name)}`)
                  }
                >
                  <span className="pill-icon">{cat.icon}</span>
                  <span className="pill-name">{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* REALTIME SEARCH INPUT */}
          <div className="category-search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder={`Search in ${currentCategoryName}...`}
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />
            {searchFilter && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchFilter("")}
              >
                ✕
              </button>
            )}
          </div>

          {!loading && (
            <div className="category-result-text">
              <span className="result-dot" />
              {uniqueCategoryFoodItems.length}{" "}
              {uniqueCategoryFoodItems.length === 1 ? "delicious dish" : "delicious dishes"} available
            </div>
          )}
        </div>
      </section>

      {/* =================================
          FOOD SECTION
      ================================= */}
      <section className="category-food-section">
        <div className="category-section-heading">
          <div>
            <span className="section-mini-title">FRESH &amp; TASTY</span>
            <h2>{currentCategoryName === "All" ? "All Popular Dishes" : `${currentCategoryName} Specials`}</h2>
          </div>

          <span className="food-count">
            {uniqueCategoryFoodItems.length} {uniqueCategoryFoodItems.length === 1 ? "Item" : "Items"}
          </span>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="category-loading">
            <div className="loading-spinner" />
            <p>Finding delicious food for you...</p>
          </div>
        )}

        {/* NO FOOD */}
        {!loading && uniqueCategoryFoodItems.length === 0 && (
          <div className="no-food">
            <div className="no-food-icon">🍽️</div>
            <h3>Nothing found for "{searchFilter || currentCategoryName}"</h3>
            <p>Try clearing your search or browsing another delicious category above.</p>
            <button
              type="button"
              className="btn-show-all-cats"
              onClick={() => {
                setSearchFilter("");
                navigate("/category/All");
              }}
            >
              Browse All Cuisines
            </button>
          </div>
        )}

        {/* FOOD GRID */}
        {!loading && uniqueCategoryFoodItems.length > 0 && (
          <div className="category-food-grid">
            {uniqueCategoryFoodItems.map((food) => {
              const foodId = food.id ?? food._id;
              const foodAvailability = getFoodAvailability(food);

              return (
                <div className="category-food-card" key={String(foodId)}>
                  {(food.is_popular || food.isPopular) && (
                    <div className="popular-badge">⭐ Popular</div>
                  )}

                  <FoodItem
                    id={foodId}
                    name={food.name}
                    price={food.price}
                    description={food.description || ""}
                    image={getFoodImage(food)}
                    images={food.images}
                    availability={foodAvailability}
                    stock_quantity={food.stock_quantity ?? food.stock}
                    is_popular={food.is_popular}
                    is_featured={food.is_featured}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <div className="category-bottom-cta">
        <div>
          <span>CAN'T DECIDE?</span>
          <h2>Explore our full menu with fast delivery</h2>
          <p>Over 100+ gourmet dishes prepared by certified cloud kitchens.</p>
        </div>
        <button
          type="button"
          className="btn-cta-explore-home"
          onClick={() => navigate("/")}
        >
          Back to Main Store →
        </button>
      </div>
    </div>
  );
};

export default Category;
