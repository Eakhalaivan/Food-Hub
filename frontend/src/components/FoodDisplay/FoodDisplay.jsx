import React, {
  useContext,
} from "react";

import "./FoodDisplay.css";

import FoodItem from "../FoodItem/FoodItem";

import {
  StoreContext,
} from "../../context/StoreContext";

const FoodDisplay = ({
  category,
}) => {
  const {
    food_list,
    loading,
  } = useContext(
    StoreContext
  );

  if (loading) {
    return (
      <div className="food-display">
        <div className="food-loading">
          <div className="loading-spinner"></div>

          <p>
            Loading delicious food...
          </p>
        </div>
      </div>
    );
  }

  const filteredItems =
    category === "All"
      ? food_list
      : food_list.filter(
          (item) => {
            const categoryName =
              item.Category?.name ||
              item.category?.name ||
              item.category ||
              "";

            return (
              categoryName
                .toLowerCase() ===
              category
                .toLowerCase()
            );
          }
        );

  return (
    <div
      className="food-display"
      id="food-display"
    >
      <div className="food-display-heading">
        <div>
          <span className="food-section-label">
            OUR MENU
          </span>

          <h2>
            Top dishes near you
          </h2>

          <p>
            Fresh and delicious food
            made for you
          </p>
        </div>

        <span className="food-count">
          {filteredItems.length}{" "}
          Items
        </span>
      </div>

      {filteredItems.length ===
      0 ? (
        <div className="no-food-items">
          <div>🍽️</div>

          <h3>
            No food items found
          </h3>

          <p>
            Try another category.
          </p>
        </div>
      ) : (
        <div className="food-display-list">
          {filteredItems.map(
            (item) => (
              <FoodItem
                key={item.id}
                id={item.id}
                name={item.name}
                price={item.price}
                description={
                  item.description
                }
                image={item.image}
                images={item.images}
                availability={
                  item.availability
                }
                stock_quantity={
                  item.stock_quantity
                }
              />
            )
          )}
        </div>
      )}
    </div>
  );
};

export default FoodDisplay;