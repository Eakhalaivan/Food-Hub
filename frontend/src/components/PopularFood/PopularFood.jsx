import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import "./PopularFood.css";

import FoodItem from "../FoodItem/FoodItem";

import { StoreContext } from "../../context/StoreContext";

const PopularFood = ({ searchText = "" }) => {
  const { food_list = [], loading } = useContext(StoreContext);

  const [liveSearch, setLiveSearch] = useState(
    searchText || localStorage.getItem("foodSearch") || ""
  );

  // ==============================
  // SCROLL TO MENU
  // ==============================
  const scrollToMenu = () => {
    const menuSection = document.getElementById("menu-section");

    if (menuSection) {
      menuSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // ==============================
  // SEARCH PARAM CHANGE
  // ==============================
  useEffect(() => {
    setLiveSearch(searchText || "");
  }, [searchText]);

  // ==============================
  // HEADER SEARCH EVENT
  // ==============================
  useEffect(() => {
    const handleFoodSearch = (event) => {
      const value = event.detail || "";

      setLiveSearch(value);

      if (value) {
        setTimeout(() => {
          const popularSection =
            document.getElementById("popular-section");

          if (popularSection) {
            popularSection.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }
        }, 100);
      }
    };

    window.addEventListener(
      "foodSearch",
      handleFoodSearch
    );

    return () => {
      window.removeEventListener(
        "foodSearch",
        handleFoodSearch
      );
    };
  }, []);

  // ==============================
  // FILTER FOOD
  // ==============================
  const filteredFoods = useMemo(() => {
    let search = String(liveSearch || "")
      .trim()
      .toLowerCase();

    // Spelling correction
    const spellingCorrections = {
      panner: "paneer",
      paner: "paneer",
      panir: "paneer",

      chiken: "chicken",
      chikn: "chicken",
      chikken: "chicken",

      sald: "salad",

      pastaa: "pasta",

      noddles: "noodles",
      nudles: "noodles",

      sandwitch: "sandwich",

      biriyani: "biryani",
      biriyaniy: "biryani",
    };

    if (spellingCorrections[search]) {
      search = spellingCorrections[search];
    }

    // No search = popular / all food items
    if (!search) {
      return food_list;
    }

    // Multiple words support
    const words = search
      .split(" ")
      .filter(Boolean);

    return food_list.filter((item) => {
      if (!item) return false;

      const name = String(
        item.name || ""
      ).toLowerCase();

      const description = String(
        item.description || ""
      ).toLowerCase();

      // Category can be string OR object
      const category =
        typeof item.category === "object"
          ? String(
              item.category?.name || ""
            ).toLowerCase()
          : String(
              item.category || ""
            ).toLowerCase();

      // Sub category can be string OR object
      const subCategory =
        typeof item.sub_category === "object"
          ? String(
              item.sub_category?.name || ""
            ).toLowerCase()
          : String(
              item.sub_category ||
                item.subCategory ||
                ""
            ).toLowerCase();

      const foodType = String(
        item.food_type || ""
      ).toLowerCase();

      const searchableText = `
        ${name}
        ${description}
        ${category}
        ${subCategory}
        ${foodType}
      `.toLowerCase();

      // Every search word must match
      return words.every((word) =>
        searchableText.includes(word)
      );
    });
  }, [food_list, liveSearch]);

  // ==============================
  // LOADING
  // ==============================
  if (loading) {
    return (
      <div className="popular-food">
        <div className="popular-food-title">
          <h1>Loading food items...</h1>
          <p>Please wait...</p>
        </div>
      </div>
    );
  }

  // ==============================
  // UI
  // ==============================
  return (
    <div
      className="popular-food"
      id="popular-food"
    >
      {/* TITLE */}
      <div className="popular-food-title">
        <h1>
          {liveSearch
            ? `Search Results for "${liveSearch}"`
            : "Popular Dishes"}
        </h1>

        <p>
          {liveSearch
            ? `Found ${filteredFoods.length} food item${
                filteredFoods.length !== 1
                  ? "s"
                  : ""
              } matching your search.`
            : "Discover our most loved dishes, freshly prepared with quality ingredients and delivered straight to your door."}
        </p>
      </div>

      {/* FOOD LIST */}
      {filteredFoods.length === 0 ? (
        <div className="no-food-found">
          <div className="no-food-icon">
            🔍
          </div>

          <h3>
            No food items found
          </h3>

          <p>
            Try searching for Chicken, Paneer,
            Biryani, Pizza, Salad or Pasta.
          </p>

          {liveSearch && (
            <button
              onClick={() => {
                setLiveSearch("");

                localStorage.removeItem(
                  "foodSearch"
                );

                window.dispatchEvent(
                  new CustomEvent(
                    "foodSearch",
                    {
                      detail: "",
                    }
                  )
                );
              }}
            >
              View Popular Dishes
            </button>
          )}
        </div>
      ) : (
        <div className="popular-food-list">
          {filteredFoods.map(
            (item, index) => (
              <FoodItem
                key={
                  item.id ||
                  item._id ||
                  index
                }
                id={
                  item.id ||
                  item._id
                }
                name={item.name}
                price={item.price}
                description={
                  item.description
                }
                image={item.image}
                images={item.images}
                availability={item.availability}
                stock_quantity={item.stock_quantity}
              />
            )
          )}
        </div>
      )}

      {/* VIEW ALL */}
      {!liveSearch && (
        <div className="popular-food-button-container">
          <button
            className="popular-food-button"
            onClick={scrollToMenu}
          >
            View All Dishes
          </button>
        </div>
      )}
    </div>
  );
};

export default PopularFood;