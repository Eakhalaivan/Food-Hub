import React, {
  useEffect,
  useState,
} from "react";

import { useParams } from "react-router-dom";

import "./Category.css";

import FoodItem from "../../components/FoodItem/FoodItem";

import {
  getItems,
  getCategories,
} from "../../api";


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
  nonveg: 9,
  nonvegetarian: 9,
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
   IMAGE
===================================== */

const getFoodImage = (food) => {
  if (
    Array.isArray(food?.images) &&
    food.images.length > 0
  ) {
    return food.images[0];
  }

  if (
    typeof food?.images === "string"
  ) {
    try {
      const parsed =
        JSON.parse(food.images);

      if (
        Array.isArray(parsed) &&
        parsed.length > 0
      ) {
        return parsed[0];
      }
    } catch {
      return food.images;
    }
  }

  return (
    food?.image ||
    food?.image_url ||
    food?.imageUrl ||
    ""
  );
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

  const [items, setItems] =
    useState([]);

  const [categories, setCategories] =
    useState([]);

  const [loading, setLoading] =
    useState(true);


  /* ===================================
     LOAD DATA
  =================================== */

  useEffect(() => {
    loadData();
  }, [category]);


  const loadData = async () => {
    try {
      setLoading(true);

      const [
        itemsResponse,
        categoriesResponse,
      ] = await Promise.all([
        getItems(),
        getCategories(),
      ]);


      /* ================================
         ITEMS
      ================================= */

      const itemList =
        Array.isArray(itemsResponse)
          ? itemsResponse
          : itemsResponse?.items || [];


      /* ================================
         CATEGORIES
      ================================= */

      const categoryList =
        Array.isArray(
          categoriesResponse
        )
          ? categoriesResponse
          : categoriesResponse?.categories ||
            [];


      setItems(itemList);
      setCategories(categoryList);

    } catch (error) {
      console.error(
        "CATEGORY PAGE ERROR:",
        error
      );

      setItems([]);
      setCategories([]);

    } finally {
      setLoading(false);
    }
  };


  /* ===================================
     CURRENT CATEGORY NAME
  =================================== */

  const currentCategoryName =
    decodeURIComponent(
      category || "Menu"
    );


  /* ===================================
     FIND CATEGORY
  =================================== */

  const currentCategory =
    categories.find(
      (cat) =>
        normalizeCategory(
          cat.name
        ) ===
        normalizeCategory(
          currentCategoryName
        )
    );


  /* ===================================
     CATEGORY ID
  =================================== */

  const currentCategoryId =
    currentCategory?.id ||
    categoryIdMap[
      normalizeCategory(
        currentCategoryName
      )
    ];


  /* ===================================
     DATABASE FOOD ONLY
  =================================== */

  const categoryFoodItems =
    items.filter((food) => {

      if (!currentCategoryId) {
        return false;
      }

      const foodCategoryId =
        food.category_id ??
        food.categoryId ??
        food.Category?.id ??
        food.category?.id;

      return (
        Number(foodCategoryId) ===
        Number(currentCategoryId)
      );
    });


  /* ===================================
     REMOVE DUPLICATE IDs
  =================================== */

  const uniqueCategoryFoodItems = [];

  const usedIds = new Set();

  categoryFoodItems.forEach(
    (food) => {

      const foodId =
        food.id ??
        food._id;

      if (!foodId) {
        return;
      }

      const id =
        String(foodId);

      if (!usedIds.has(id)) {
        usedIds.add(id);

        uniqueCategoryFoodItems.push(
          food
        );
      }
    }
  );


  /* ===================================
     RETURN
  =================================== */

  return (
    <div className="category-page">

      {/* =================================
          HERO
      ================================= */}

      <section className="category-hero">

        <div className="category-hero-content">

          <div className="category-eyebrow">

            <span></span>

            EXPLORE OUR MENU

            <span></span>

          </div>


          <h1>

            Delicious{" "}

            <strong>
              {currentCategoryName}
            </strong>{" "}

            for You

          </h1>


          <p>
            Discover delicious food
            specially selected for you.
          </p>


          {!loading &&
            uniqueCategoryFoodItems.length >
              0 && (

              <div className="category-result-text">

                <span className="result-dot"></span>

                {
                  uniqueCategoryFoodItems.length
                }{" "}
                delicious items waiting
                for you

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

            <span className="section-mini-title">
              FRESH & TASTY
            </span>

            <h2>
              What are you craving?
            </h2>

          </div>


          {!loading &&
            uniqueCategoryFoodItems.length >
              0 && (

              <span className="food-count">

                {
                  uniqueCategoryFoodItems.length
                }{" "}
                Items

              </span>

            )}

        </div>


        {/* =================================
            LOADING
        ================================= */}

        {loading && (

          <div className="category-loading">

            <div className="loading-spinner"></div>

            <p>
              Finding delicious food
              for you...
            </p>

          </div>

        )}


        {/* =================================
            NO FOOD
        ================================= */}

        {!loading &&
          uniqueCategoryFoodItems.length ===
            0 && (

            <div className="no-food">

              <div className="no-food-icon">
                🍽️
              </div>

              <h3>
                Nothing here yet
              </h3>

              <p>
                We're preparing something
                delicious for this category.
              </p>

            </div>

          )}


        {/* =================================
            FOOD GRID
        ================================= */}

        {!loading &&
          uniqueCategoryFoodItems.length >
            0 && (

            <div className="category-food-grid">

              {uniqueCategoryFoodItems.map(
                (food) => {

                  const foodId =
                    food.id ??
                    food._id;

                  /*
                    IMPORTANT

                    User-ku stock number
                    show panna koodathu.

                    Only:
                    Available
                    Not Available
                  */

                  const foodAvailability =
                    getFoodAvailability(
                      food
                    );

                  return (

                    <div
                      className="category-food-card"
                      key={String(foodId)}
                    >

                      {/* ==========================
                          POPULAR
                      ========================== */}

                      {(
                        food.is_popular ||
                        food.isPopular
                      ) && (

                        <div className="popular-badge">

                          ⭐ Popular

                        </div>

                      )}


                      {/* ==========================
                          FOOD
                      ========================== */}

                      <FoodItem

                        id={foodId}

                        name={
                          food.name
                        }

                        price={
                          food.price
                        }

                        description={
                          food.description ||
                          ""
                        }

                        image={
                          getFoodImage(food)
                        }

                        images={
                          food.images
                        }

                        availability={
                          foodAvailability
                        }

                        stock_quantity={
                          food.stock_quantity ?? food.stock
                        }

                        is_popular={
                          food.is_popular
                        }

                        is_featured={
                          food.is_featured
                        }

                      />

                    </div>

                  );
                }
              )}

            </div>

          )}

      </section>


      {/* =================================
          BOTTOM CTA
      ================================= */}

      {!loading &&
        uniqueCategoryFoodItems.length >
          0 && (

          <section className="category-bottom-cta">

            <div>

              <span>
                HUNGRY ALREADY?
              </span>

              <h2>
                Your next favourite dish
                is waiting for you.
              </h2>

              <p>
                Freshly prepared.
                Deliciously delivered.
              </p>

            </div>


            <div className="cta-emoji">
              🍕
            </div>

          </section>

        )}

    </div>
  );
};


export default Category;