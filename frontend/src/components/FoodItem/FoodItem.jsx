import React, { useContext, useEffect, useState } from "react";
import "./FoodItem.css";
import { StoreContext } from "../../context/StoreContext";

const FoodItem = ({
  id,
  name,
  price,
  description,
  image,
  images,
  availability,
  stock_quantity,
}) => {
  const {
    cartItems,
    addToCart,
    removeFromCart,
  } = useContext(StoreContext);

  const itemId = String(id);

  const quantity = Number(cartItems[itemId] || 0);

  const stock = Number(stock_quantity !== undefined ? stock_quantity : 999);
  const isOutOfStock = stock <= 0;

  const isAvailable =
    !isOutOfStock &&
    (availability === undefined ||
      availability === true ||
      availability === 1 ||
      availability === "1" ||
      availability === "true");

  const getImages = () => {
    let imageList = [];

    if (Array.isArray(images)) {
      imageList = images.filter(Boolean);
    } else if (typeof images === "string") {
      try {
        const parsed = JSON.parse(images);

        if (Array.isArray(parsed)) {
          imageList = parsed.filter(Boolean);
        } else if (images.trim()) {
          imageList = [images];
        }
      } catch {
        if (images.trim()) {
          imageList = [images];
        }
      }
    }

    if (imageList.length === 0 && image) {
      imageList = [image];
    }

    return imageList;
  };

  const foodImages = getImages();

  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    setCurrentImage(0);
  }, [id]);

  const getImageUrl = (imagePath) => {
    if (!imagePath) {
      const fallbackNum = id ? ((Number(id) - 1) % 32) + 1 : 1;
      return `/images/foods/food_${fallbackNum}.png`;
    }

    const path = String(imagePath).trim();

    if (path.includes("cloudinary.com") || path.includes("food_")) {
      const match = path.match(/food_(\d+)\.png/);
      if (match) return `/images/foods/food_${match[1]}.png`;
    }

    if (
      path.startsWith("http://") ||
      path.startsWith("https://") ||
      path.startsWith("data:")
    ) {
      return path;
    }

    if (
      path.startsWith("/assets/") ||
      path.startsWith("/src/") ||
      path.startsWith("/images/")
    ) {
      return path;
    }

    return `http://localhost:4000/${path.replace(/^\/+/, "")}`;
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();

    if (!isAvailable) {
      return;
    }

    addToCart(itemId);
  };

  const handleRemoveFromCart = (event) => {
    event.stopPropagation();

    removeFromCart(itemId);
  };

  const handleImageChange = (event, index) => {
    event.stopPropagation();

    setCurrentImage(index);
  };

  const imageUrl =
    foodImages.length > 0
      ? getImageUrl(
          foodImages[
            Math.min(
              currentImage,
              foodImages.length - 1
            )
          ]
        )
      : "";

  const cardClassName = [
    "food-item",
    isOutOfStock ? "is-out-of-stock" : "",
    !isOutOfStock && !isAvailable ? "is-unavailable" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={cardClassName}>

      {/* IMAGE */}
      <div className="food-item-img-container">

        {imageUrl ? (
          <img
            className="food-item-image"
            src={imageUrl}
            alt={name || "Food"}
            draggable="false"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              const fallbackNum = id ? ((Number(id) - 1) % 32) + 1 : 1;
              event.currentTarget.src = `/images/foods/food_${fallbackNum}.png`;
            }}
          />
        ) : (
          <div className="food-image-placeholder">
            🍽️
          </div>
        )}

        {/* IMAGE DOTS */}
        {foodImages.length > 1 && (
          <div className="food-image-dots">

            {foodImages.map((_, index) => (
              <button
                key={index}
                type="button"
                className={
                  index === currentImage
                    ? "active"
                    : ""
                }
                onClick={(event) =>
                  handleImageChange(
                    event,
                    index
                  )
                }
                aria-label={`Show image ${
                  index + 1
                }`}
              />
            ))}

          </div>
        )}

        {/* AVAILABILITY */}
        {isOutOfStock ? (
          <div className="food-availability-badge out-of-stock">
            Out of Stock
          </div>
        ) : !isAvailable ? (
          <div className="food-availability-badge unavailable">
            Unavailable
          </div>
        ) : (
          <div className="food-availability-badge available">
            Available
          </div>
        )}

      </div>

      {/* FOOD INFO */}
      <div className="food-item-info">

        {/* NAME + RATING */}
        <div className="food-item-name-rating">

          <p>{name}</p>

          <span>★★★★★</span>

        </div>

        {/* DESCRIPTION */}
        <p className="food-item-desc">
          {description ||
            "Delicious food prepared fresh for you."}
        </p>

        {/* PRICE */}
        <p className="food-item-price">
          ₹{Number(price || 0).toFixed(2)}
        </p>

        {/* CART */}
        {isOutOfStock ? (

          <button
            type="button"
            className="quick-add-btn out-of-stock-btn"
            disabled
          >
            Out of Stock
          </button>

        ) : !isAvailable ? (

          <button
            type="button"
            className="quick-add-btn not-available-btn"
            disabled
          >
            Unavailable
          </button>

        ) : quantity === 0 ? (

          <button
            type="button"
            className="quick-add-btn"
            onClick={handleAddToCart}
          >
            <span>+</span>
            Add to Cart
          </button>

        ) : (

          <div className="food-item-counter">

            <button
              type="button"
              onClick={handleRemoveFromCart}
            >
              −
            </button>

            <span>{quantity}</span>

            <button
              type="button"
              onClick={handleAddToCart}
            >
              +
            </button>

          </div>

        )}

      </div>

    </div>
  );
};

export default FoodItem;