import React, {
  createContext,
  useEffect,
  useState,
} from "react";

import axios from "axios";
import { food_list as staticFoodList } from "../assets/assets/frontend_assets/assets";

export const StoreContext = createContext(null);

const API_URL = "http://localhost:4000/api";

const initialFoods = (staticFoodList || []).map((it) => ({
  ...it,
  id: String(it._id || it.id),
  stock_quantity: 50,
  availability: true,
}));

const StoreContextProvider = ({ children }) => {
  const [food_list, setFoodList] = useState(initialFoods);
  const [loading, setLoading] = useState(true);

  // =========================
  // CART FROM LOCAL STORAGE
  // =========================

  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart =
        localStorage.getItem("cartItems");

      return savedCart
        ? JSON.parse(savedCart)
        : {};
    } catch (error) {
      console.error(
        "Cart loading error:",
        error
      );

      return {};
    }
  });

  // =========================
  // FETCH FOOD
  // =========================

  const fetchFoodItems = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/items`
      );

      const rawData = response.data;
      let dbItems = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
        ? rawData.data
        : Array.isArray(rawData?.items)
        ? rawData.items
        : [];

      if (!dbItems || dbItems.length === 0) {
        dbItems = initialFoods;
      }

      console.log(
        "DATABASE ITEMS:",
        dbItems.length
      );

      // =========================
      // FORMAT FOOD ITEMS
      // =========================

      const formattedItems = dbItems.map(
        (item) => {
          // CATEGORY
          const categoryName =
            item.Category?.name ||
            item.category?.name ||
            "";

          // =========================
          // IMAGES
          // =========================

          let imageList = [];

          if (Array.isArray(item.images)) {
            imageList =
              item.images.filter(Boolean);
          } else if (
            typeof item.images === "string"
          ) {
            try {
              const parsed =
                JSON.parse(item.images);

              if (Array.isArray(parsed)) {
                imageList =
                  parsed.filter(Boolean);
              }
            } catch (error) {
              if (item.images.trim()) {
                imageList = [
                  item.images,
                ];
              }
            }
          }

          // SINGLE IMAGE FALLBACK
          if (
            imageList.length === 0 &&
            item.image
          ) {
            imageList = [item.image];
          }

          // =========================
          // STOCK
          // =========================

          const stock =
            Number(
              item.stock_quantity
            );

          // =========================
          // AVAILABILITY
          // =========================
          // AVAILABILITY
          // =========================

          const isItemAvailable =
            item.availability === undefined ||
            item.availability === true ||
            item.availability === 1 ||
            item.availability === "1" ||
            item.availability === "true";

          return {
            id: String(item.id),

            name: item.name || "",

            price: Number(
              item.price || 0
            ),

            description:
              item.description || "",

            image: (() => {
              const rawImg = item.image || imageList[0] || "";
              if (!rawImg) return `/images/foods/food_${((Number(item.id || 1) - 1) % 32) + 1}.png`;
              if (rawImg.includes("cloudinary.com") || rawImg.includes("food_")) {
                const match = rawImg.match(/food_(\d+)\.png/);
                if (match) return `/images/foods/food_${match[1]}.png`;
              }
              if (rawImg.startsWith("http://localhost:4000/uploads/")) {
                return `/images/foods/${rawImg.replace("http://localhost:4000/uploads/", "")}`;
              }
              return rawImg;
            })(),

            images: imageList,

            category:
              categoryName,

            Category:
              item.Category || null,

            category_id:
              item.category_id ??
              item.Category?.id ??
              null,

            sub_category_id:
              item.sub_category_id ??
              item.SubCategory?.id ??
              null,

            stock_quantity:
              Number.isNaN(stock)
                ? 0
                : stock,

            availability:
              Boolean(isItemAvailable),

            is_popular:
              Boolean(item.is_popular),

            is_featured:
              Boolean(item.is_featured),
          };
        }
      );

      // =========================
      // REMOVE DUPLICATES
      // =========================

      const uniqueItems = [];

      const usedIds = new Set();

      formattedItems.forEach(
        (item) => {
          const id = String(item.id);

          if (!usedIds.has(id)) {
            usedIds.add(id);
            uniqueItems.push(item);
          }
        }
      );

      console.log(
        "FINAL FOOD LIST:",
        uniqueItems
      );

      setFoodList(uniqueItems);
    } catch (error) {
      console.error(
        "Food fetch error:",
        error
      );

      setFoodList((prev) => (prev && prev.length > 0 ? prev : initialFoods));
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // INITIAL FETCH & REALTIME LISTENERS
  // =========================

  useEffect(() => {
    fetchFoodItems();

    const handleRefresh = () => {
      fetchFoodItems();
    };

    window.addEventListener("refreshFoods", handleRefresh);
    window.addEventListener("focus", handleRefresh);

    return () => {
      window.removeEventListener("refreshFoods", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, []);

  // =========================
  // SAVE CART
  // =========================

  useEffect(() => {
    localStorage.setItem(
      "cartItems",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // =========================
  // ADD TO CART
  // =========================

  const addToCart = (itemId) => {
    const id = String(itemId);
    const item = food_list.find((f) => String(f.id || f._id) === id);

    if (item) {
      if (Number(item.stock_quantity || 0) <= 0) {
        alert(`"${item.name}" is currently Out of Stock.`);
        return;
      }
      if (!item.availability) {
        alert(`"${item.name}" is currently Unavailable.`);
        return;
      }
    }

    setCartItems((previous) => {
      const currentQuantity =
        Number(previous[id] || 0);

      return {
        ...previous,
        [id]:
          currentQuantity + 1,
      };
    });
  };

  // =========================
  // REMOVE ONE
  // =========================

  const removeFromCart = (itemId) => {
    const id = String(itemId);

    setCartItems((previous) => {
      const updated = {
        ...previous,
      };

      const quantity =
        Number(updated[id] || 0);

      if (quantity <= 1) {
        delete updated[id];
      } else {
        updated[id] =
          quantity - 1;
      }

      return updated;
    });
  };

  // =========================
  // REMOVE COMPLETELY
  // =========================

  const removeItem = (itemId) => {
    const id = String(itemId);

    setCartItems((previous) => {
      const updated = {
        ...previous,
      };

      delete updated[id];

      return updated;
    });
  };

  // =========================
  // CLEAR CART
  // =========================

  const clearCart = () => {
    setCartItems({});
  };

  // =========================
  // TOTAL ITEMS
  // =========================

  const getTotalCartItems = () => {
    return Object.values(
      cartItems
    ).reduce(
      (total, quantity) =>
        total +
        Number(quantity || 0),
      0
    );
  };

  // =========================
  // SUBTOTAL
  // =========================

  const getTotalCartAmount = () => {
    return food_list.reduce(
      (total, item) => {
        const id =
          String(item.id || item._id);

        const quantity =
          Number(
            cartItems[id] || 0
          );

        const price =
          Number(
            item.price || 0
          );

        return (
          total +
          price * quantity
        );
      },
      0
    );
  };

  // =========================
  // DELIVERY
  // =========================

  const getDeliveryFee = () => {
    const subtotal =
      getTotalCartAmount();

    if (subtotal === 0) {
      return 0;
    }

    if (subtotal >= 500) {
      return 0;
    }

    return 40;
  };

  // =========================
  // TAX
  // =========================

  const getTaxAmount = () => {
    return (
      getTotalCartAmount() *
      0.05
    );
  };

  // =========================
  // GRAND TOTAL
  // =========================

  const getGrandTotal = () => {
    const subtotal =
      getTotalCartAmount();

    const delivery =
      getDeliveryFee();

    const tax =
      getTaxAmount();

    return (
      subtotal +
      delivery +
      tax
    );
  };

  // =========================
  // CONTEXT
  // =========================

  const contextValue = {
    food_list,

    cartItems,

    loading,

    addToCart,

    removeFromCart,

    removeItem,

    clearCart,

    getTotalCartItems,

    getTotalCartAmount,

    getDeliveryFee,

    getTaxAmount,

    getGrandTotal,

    fetchFoodItems,
  };

  return (
    <StoreContext.Provider
      value={contextValue}
    >
      {children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;