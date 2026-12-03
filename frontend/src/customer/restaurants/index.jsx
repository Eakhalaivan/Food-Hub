import React, { useState, useEffect, useContext, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  Star,
  Clock,
  Heart,
  ChevronDown,
  Check,
  X,
  ArrowRight,
  Sparkles,
  Utensils,
  ShieldCheck,
  Flame,
  Tag,
  Plus,
  Minus,
  ShoppingBag,
  Eye,
  ExternalLink,
  Award,
  Zap,
  SlidersHorizontal,
  Compass,
  CheckCircle2,
  Crown,
} from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import CheckoutNavbar from "../../pages/Placeorder/components/CheckoutNavbar";
import "./restaurants.css";

const RESTAURANTS_DATA = [
  {
    id: 1,
    name: "Biryani House & Royal Tandoor",
    slug: "biryani-house",
    cuisine: "Biryani • North Indian • Mughlai",
    rating: 4.9,
    reviewCount: "14.2k+",
    deliveryTime: "20-25 mins",
    deliveryMins: 22,
    minOrder: 149,
    costForTwo: 350,
    location: "T. Nagar, Chennai • 1.8 km",
    bannerImage: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/checkout-thumb-biryani.png",
    offer: "50% OFF up to ₹100 • Use BIRYANI50",
    pureVeg: false,
    tag: "Bestseller",
    isGourmet: true,
    signatureDishes: [
      { id: "bh-1", name: "Royal Chicken Dum Biryani", price: 220, isVeg: false, desc: "Aromatic aged basmati cooked with tender chicken and saffron herbs." },
      { id: "bh-2", name: "Tandoori Chicken Platter", price: 260, isVeg: false, desc: "Smoky charcoal tandoori chicken served with mint chutney." },
      { id: "bh-3", name: "Mirchi Ka Salan & Raita", price: 60, isVeg: true, desc: "Traditional Hyderabadi peanut sesame curry with seasoned raita." },
    ],
  },
  {
    id: 2,
    name: "Milano Artisan Pizza & Pasta",
    slug: "milano-pizza",
    cuisine: "Italian • Pizza • Gourmet Pasta",
    rating: 4.8,
    reviewCount: "8.4k+",
    deliveryTime: "25-30 mins",
    deliveryMins: 28,
    minOrder: 199,
    costForTwo: 450,
    location: "Nungambakkam, Chennai • 2.6 km",
    bannerImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_9.png",
    offer: "FLAT ₹125 OFF on Woodfired Pizzas",
    pureVeg: false,
    tag: "Chef's Choice",
    isGourmet: true,
    signatureDishes: [
      { id: "ml-1", name: "Truffle Mushroom Stonebaked Pizza", price: 340, isVeg: true, desc: "Wild forest mushrooms, truffle glaze, and fresh buffalo mozzarella." },
      { id: "ml-2", name: "Creamy Chicken Alfredo Penne", price: 290, isVeg: false, desc: "Al dente penne pasta tossed in rich parmesan cream sauce." },
      { id: "ml-3", name: "Crispy Garlic Breadsticks", price: 120, isVeg: true, desc: "Warm artisan bread with roasted garlic butter and herbs." },
    ],
  },
  {
    id: 3,
    name: "The Royal Green Bowl (100% Organic)",
    slug: "royal-green-bowl",
    cuisine: "Healthy Salads • Organic Bowls • Vegan",
    rating: 4.8,
    reviewCount: "5.2k+",
    deliveryTime: "15-20 mins",
    deliveryMins: 18,
    minOrder: 149,
    costForTwo: 300,
    location: "Alwarpet, Chennai • 2.1 km",
    bannerImage: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_1.png",
    offer: "FREE EXPRESS DELIVERY • VIP Perk",
    pureVeg: true,
    tag: "Healthy Pick",
    isGourmet: false,
    signatureDishes: [
      { id: "gb-1", name: "Mediterranean Greek Salad Bowl", price: 180, isVeg: true, desc: "Crisp cucumbers, kalamata olives, cherry tomatoes & Greek feta." },
      { id: "gb-2", name: "Avocado & Quinoa Power Bowl", price: 210, isVeg: true, desc: "Hass avocado, tri-color quinoa, roasted pumpkin seeds & lemon tahini." },
      { id: "gb-3", name: "Fresh Detox Cold Pressed Juice", price: 90, isVeg: true, desc: "Apple, beetroot, carrot and ginger cold-extracted daily." },
    ],
  },
  {
    id: 4,
    name: "Tokyo Ramen & Sushi Bar",
    slug: "tokyo-ramen-sushi",
    cuisine: "Japanese • Asian • Sushi & Dimsum",
    rating: 4.9,
    reviewCount: "6.1k+",
    deliveryTime: "30-35 mins",
    deliveryMins: 32,
    minOrder: 249,
    costForTwo: 650,
    location: "RA Puram, Chennai • 3.5 km",
    bannerImage: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_12.png",
    offer: "20% CASHBACK with FoodHub Wallet",
    pureVeg: false,
    tag: "Trending",
    isGourmet: true,
    signatureDishes: [
      { id: "tk-1", name: "Signature Tonkotsu Ramen", price: 380, isVeg: false, desc: "Rich 12-hour simmered broth with chashu, ajitsuke tamago & nori." },
      { id: "tk-2", name: "Salmon & Avocado Maki Roll (8 Pcs)", price: 420, isVeg: false, desc: "Atlantic salmon, ripe avocado, seasoned sushi rice & tobiko." },
      { id: "tk-3", name: "Steamed Edamame with Sea Salt", price: 160, isVeg: true, desc: "Tender Japanese green soybeans sprinkled with coarse sea salt." },
    ],
  },
  {
    id: 5,
    name: "Spice Garden Tandoor & Curries",
    slug: "spice-garden",
    cuisine: "North Indian • Tandoori • Kebabs",
    rating: 4.7,
    reviewCount: "9.5k+",
    deliveryTime: "25-30 mins",
    deliveryMins: 26,
    minOrder: 149,
    costForTwo: 400,
    location: "Mylapore, Chennai • 2.9 km",
    bannerImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_3.png",
    offer: "FLAT ₹50 OFF on Rich Curries",
    pureVeg: false,
    tag: "Family Favorite",
    isGourmet: false,
    signatureDishes: [
      { id: "sg-1", name: "Signature Butter Chicken", price: 280, isVeg: false, desc: "Tender tandoori chicken simmered in rich velvety tomato cashew gravy." },
      { id: "sg-2", name: "Dal Makhani (Slow Cooked)", price: 190, isVeg: true, desc: "Black lentils slow-cooked overnight with churned white butter." },
      { id: "sg-3", name: "Butter Garlic Naan (2 Pcs)", price: 80, isVeg: true, desc: "Fresh tandoor-baked flatbread brushed with garlic butter." },
    ],
  },
  {
    id: 6,
    name: "Madras Tiffin Room (Pure Veg)",
    slug: "madras-tiffin-room",
    cuisine: "South Indian • Dosa • Filter Coffee",
    rating: 4.9,
    reviewCount: "21k+",
    deliveryTime: "15-20 mins",
    deliveryMins: 16,
    minOrder: 99,
    costForTwo: 200,
    location: "T. Nagar, Chennai • 0.9 km",
    bannerImage: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_18.png",
    offer: "20% OFF on Morning & Evening Combos",
    pureVeg: true,
    tag: "Heritage Spot",
    isGourmet: false,
    signatureDishes: [
      { id: "mtr-1", name: "Ghee Podi Crispy Roast Dosa", price: 110, isVeg: true, desc: "Crisp golden crepe roasted in pure cow ghee and gun powder." },
      { id: "mtr-2", name: "Medu Vada with Sambar & 3 Chutneys", price: 60, isVeg: true, desc: "Crispy lentil fritters served hot with spiced vegetable sambar." },
      { id: "mtr-3", name: "Kumbakonam Degree Filter Coffee", price: 40, isVeg: true, desc: "Freshly brewed chicory coffee with frothy full cream milk." },
    ],
  },
  {
    id: 7,
    name: "Sweet Craving French Bakery & Cafe",
    slug: "sweet-craving-bakery",
    cuisine: "Bakery • Pastries • Specialty Coffee",
    rating: 4.8,
    reviewCount: "4.3k+",
    deliveryTime: "20-25 mins",
    deliveryMins: 22,
    minOrder: 99,
    costForTwo: 280,
    location: "Besant Nagar, Chennai • 4.2 km",
    bannerImage: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_5.png",
    offer: "BUY 1 GET 1 on Artisan Pastries",
    pureVeg: false,
    tag: "Artisan Cafe",
    isGourmet: true,
    signatureDishes: [
      { id: "sc-1", name: "Belgian Chocolate Truffle Pastry", price: 140, isVeg: true, desc: "Rich dark chocolate ganache with moist cocoa sponge cake." },
      { id: "sc-2", name: "Butter Almond Croissant", price: 120, isVeg: false, desc: "Flaky Parisian pastry filled with frangipane almond cream." },
      { id: "sc-3", name: "Caramel Macchiato Coffee", price: 110, isVeg: true, desc: "Espresso with steamed milk and Madagascar vanilla caramel drizzle." },
    ],
  },
  {
    id: 8,
    name: "The Burger & Shake Bistro",
    slug: "burger-shake-bistro",
    cuisine: "Fast Food • American Burgers • Shakes",
    rating: 4.7,
    reviewCount: "7.8k+",
    deliveryTime: "20-25 mins",
    deliveryMins: 24,
    minOrder: 129,
    costForTwo: 320,
    location: "Velachery, Chennai • 3.8 km",
    bannerImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_10.png",
    offer: "COMBO: Burger + Fries + Shake at ₹249",
    pureVeg: false,
    tag: "Late Night",
    isGourmet: false,
    signatureDishes: [
      { id: "bb-1", name: "Smoky BBQ Crispy Chicken Burger", price: 190, isVeg: false, desc: "Crispy fried chicken breast, hickory barbecue glaze & cheddar." },
      { id: "bb-2", name: "Cheesy Peri Peri Loaded Fries", price: 130, isVeg: true, desc: "Golden crinkle-cut fries tossed in peri peri spice with cheese sauce." },
      { id: "bb-3", name: "Oreo & Belgian Chocolate Shake", price: 110, isVeg: true, desc: "Thick ice cream shake blended with real crunchy Oreo biscuits." },
    ],
  },
];

const CUISINE_CATEGORIES = [
  { id: "ALL", name: "All Cuisines", emoji: "🍽️" },
  { id: "Biryani", name: "Biryani & Mughlai", emoji: "🍚" },
  { id: "Italian", name: "Pizza & Italian", emoji: "🍕" },
  { id: "South Indian", name: "South Indian", emoji: "🥞" },
  { id: "North Indian", name: "North Indian", emoji: "🍛" },
  { id: "Japanese", name: "Japanese & Asian", emoji: "🍣" },
  { id: "Salads", name: "Healthy Bowls", emoji: "🥗" },
  { id: "Bakery", name: "Bakery & Cafe", emoji: "🥐" },
  { id: "Fast Food", name: "Burgers & Shakes", emoji: "🍔" },
];

const Restaurants = () => {
  const navigate = useNavigate();
  const { cartItems, food_list, addToCart } = useContext(StoreContext);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCuisine, setActiveCuisine] = useState("ALL");
  const [activeSort, setActiveSort] = useState("recommended"); // "recommended" | "rating" | "delivery" | "cost_asc" | "cost_desc"
  const [filterPureVeg, setFilterPureVeg] = useState(false);
  const [filterFastDelivery, setFilterFastDelivery] = useState(false);
  const [filterTopRated, setFilterTopRated] = useState(false);
  const [filterGourmet, setFilterGourmet] = useState(false);

  // Quick View Modal State
  const [previewRestaurant, setPreviewRestaurant] = useState(null);

  // Favorites state in localStorage
  const [favoriteRestIds, setFavoriteRestIds] = useState(() => {
    try {
      const favs = localStorage.getItem("foodhub_fav_restaurants");
      return favs ? JSON.parse(favs) : [1, 3];
    } catch {
      return [1, 3];
    }
  });

  // Toast feedback
  const [toastMsg, setToastMsg] = useState("");
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  // Sync favorites
  const toggleFavoriteRestaurant = (e, id, name) => {
    e.stopPropagation();
    setFavoriteRestIds((prev) => {
      const isFav = prev.includes(id);
      const updated = isFav ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("foodhub_fav_restaurants", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      showToast(isFav ? `Removed ${name} from favorites` : `Added ${name} to favorites! ⭐`);
      return updated;
    });
  };

  // Cart item total count
  const cartTotalCount = Object.values(cartItems || {}).reduce(
    (sum, q) => sum + (Number(q) || 0),
    0
  );

  // Filter & Sort Logic
  const filteredRestaurants = useMemo(() => {
    let result = [...RESTAURANTS_DATA];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q) ||
          r.signatureDishes.some((d) => d.name.toLowerCase().includes(q))
      );
    }

    // Cuisine filter
    if (activeCuisine !== "ALL") {
      result = result.filter((r) =>
        r.cuisine.toLowerCase().includes(activeCuisine.toLowerCase())
      );
    }

    // Toggle filters
    if (filterPureVeg) {
      result = result.filter((r) => r.pureVeg);
    }
    if (filterFastDelivery) {
      result = result.filter((r) => r.deliveryMins <= 25);
    }
    if (filterTopRated) {
      result = result.filter((r) => r.rating >= 4.8);
    }
    if (filterGourmet) {
      result = result.filter((r) => r.isGourmet);
    }

    // Sorting
    switch (activeSort) {
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "delivery":
        result.sort((a, b) => a.deliveryMins - b.deliveryMins);
        break;
      case "cost_asc":
        result.sort((a, b) => a.costForTwo - b.costForTwo);
        break;
      case "cost_desc":
        result.sort((a, b) => b.costForTwo - a.costForTwo);
        break;
      default:
        // recommended (default order)
        break;
    }

    return result;
  }, [
    searchQuery,
    activeCuisine,
    activeSort,
    filterPureVeg,
    filterFastDelivery,
    filterTopRated,
    filterGourmet,
  ]);

  return (
    <div className="luxury-restaurants-viewport">
      {/* 1. TOP FLOATING LUXURY NAVBAR */}
      <CheckoutNavbar cartCount={cartTotalCount} />

      {/* Toast Alert */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="restaurants-toast-alert"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
          >
            <CheckCircle2 size={16} className="toast-icon" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="restaurants-main-container">
        {/* ========================================================= */}
        {/* HERO RESTAURANTS DISCOVERY BANNER                         */}
        {/* ========================================================= */}
        <section className="restaurants-hero-card">
          <div className="hero-content-col">
            <div className="hero-breadcrumb-row">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">&gt;</span>
              <span className="breadcrumb-current">Restaurants &amp; Kitchens</span>
            </div>

            <h1 className="hero-heading">
              Discover Top Restaurants &amp; <span className="highlight-text">Artisan Kitchens</span>
            </h1>
            <p className="hero-subtitle">
              Order signature meals from Chennai’s highest-rated culinary spots. Express 25-minute delivery guaranteed.
            </p>

            {/* Location & Quick Meta Row */}
            <div className="hero-location-pills-row">
              <div className="hero-loc-pill">
                <MapPin size={14} className="pin-icon-orange" />
                <span>Delivering to <strong>Chennai, Tamil Nadu</strong></span>
              </div>
              <div className="hero-stat-pill">
                <Sparkles size={13} className="sparkle-gold" />
                <span>150+ Verified Kitchens</span>
              </div>
              <div className="hero-stat-pill">
                <Award size={13} className="award-emerald" />
                <span>Avg Rating 4.8★</span>
              </div>
            </div>

            {/* Interactive Search Bar */}
            <div className="hero-search-wrapper">
              <Search size={18} className="search-icon-gray" />
              <input
                type="text"
                placeholder="Search by restaurant name, cuisine (Biryani, Pizza, Dosa) or dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="hero-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery("")}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="hero-photo-showcase-col">
            <div className="hero-curated-badge-card">
              <div className="curated-avatar-row">
                <img src="/checkout-thumb-biryani.png" alt="Biryani" className="curated-img" />
                <img src="/food_1.png" alt="Salad" className="curated-img" />
                <img src="/food_9.png" alt="Pizza" className="curated-img" />
              </div>
              <div className="curated-meta-text">
                <strong>Curated FoodHub Fleet</strong>
                <small>100% Hygienic • Contactless Delivery</small>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CUISINE FILTER CAROUSEL                                   */}
        {/* ========================================================= */}
        <section className="cuisine-carousel-section">
          <div className="cuisine-scroll-container">
            {CUISINE_CATEGORIES.map((cat) => {
              const isActive = activeCuisine === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`cuisine-bubble-btn ${isActive ? "active" : ""}`}
                  onClick={() => setActiveCuisine(cat.id)}
                >
                  <span className="bubble-emoji">{cat.emoji}</span>
                  <span className="bubble-name">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ========================================================= */}
        {/* SORT & SECONDARY FILTER CONTROLS                          */}
        {/* ========================================================= */}
        <section className="filters-sorting-bar">
          <div className="toggle-filters-group">
            <button
              type="button"
              className={`pill-filter-toggle ${filterPureVeg ? "active" : ""}`}
              onClick={() => setFilterPureVeg(!filterPureVeg)}
            >
              <span className="veg-leaf-icon">🌱</span>
              <span>Pure Veg Only</span>
            </button>

            <button
              type="button"
              className={`pill-filter-toggle ${filterFastDelivery ? "active" : ""}`}
              onClick={() => setFilterFastDelivery(!filterFastDelivery)}
            >
              <Zap size={13} className="lightning-icon" />
              <span>Under 25 mins</span>
            </button>

            <button
              type="button"
              className={`pill-filter-toggle ${filterTopRated ? "active" : ""}`}
              onClick={() => setFilterTopRated(!filterTopRated)}
            >
              <Star size={13} fill="#F59E0B" color="#F59E0B" />
              <span>Rating 4.8+</span>
            </button>

            <button
              type="button"
              className={`pill-filter-toggle ${filterGourmet ? "active" : ""}`}
              onClick={() => setFilterGourmet(!filterGourmet)}
            >
              <Crown size={13} className="crown-icon" />
              <span>Gourmet Curated</span>
            </button>
          </div>

          <div className="sort-dropdown-wrap">
            <SlidersHorizontal size={14} className="sort-slider-icon" />
            <span className="sort-label">Sort:</span>
            <select
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value)}
              className="sort-select-input"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Rating: High to Low</option>
              <option value="delivery">Fastest Delivery</option>
              <option value="cost_asc">Cost: Low to High</option>
              <option value="cost_desc">Cost: High to Low</option>
            </select>
          </div>
        </section>

        {/* Results Counter */}
        <div className="results-counter-strip">
          <p className="results-text">
            Showing <strong>{filteredRestaurants.length}</strong> top restaurant
            {filteredRestaurants.length !== 1 ? "s" : ""} in Chennai
          </p>
          {(filterPureVeg || filterFastDelivery || filterTopRated || filterGourmet || activeCuisine !== "ALL" || searchQuery) && (
            <button
              type="button"
              className="btn-clear-all-filters"
              onClick={() => {
                setActiveCuisine("ALL");
                setSearchQuery("");
                setFilterPureVeg(false);
                setFilterFastDelivery(false);
                setFilterTopRated(false);
                setFilterGourmet(false);
                setActiveSort("recommended");
              }}
            >
              <X size={12} />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>

        {/* ========================================================= */}
        {/* LUXURY RESTAURANT CARDS GRID                              */}
        {/* ========================================================= */}
        {filteredRestaurants.length === 0 ? (
          <div className="no-restaurants-found-box">
            <Utensils size={48} className="empty-fork-icon" />
            <h3>No matching restaurants found</h3>
            <p>Try clearing filters or searching for another cuisine or dish.</p>
            <button
              type="button"
              className="btn-primary-orange inline-btn"
              onClick={() => {
                setActiveCuisine("ALL");
                setSearchQuery("");
                setFilterPureVeg(false);
                setFilterFastDelivery(false);
                setFilterTopRated(false);
                setFilterGourmet(false);
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="luxury-restaurants-grid">
            {filteredRestaurants.map((rest) => {
              const isFav = favoriteRestIds.includes(rest.id);
              return (
                <div
                  key={rest.id}
                  className="luxury-restaurant-card"
                  onClick={() => setPreviewRestaurant(rest)}
                >
                  {/* Banner Image Container */}
                  <div className="card-cover-wrapper">
                    <img
                      src={rest.bannerImage}
                      alt={rest.name}
                      className="card-cover-img"
                      loading="lazy"
                    />

                    {/* Gradient Overlay */}
                    <div className="card-gradient-scrim" />

                    {/* Top Floating Badges */}
                    <div className="cover-top-badges-row">
                      <span className="card-rating-pill">
                        <Star size={11} fill="#F59E0B" color="#F59E0B" />
                        <span>{rest.rating}</span>
                        <small>({rest.reviewCount})</small>
                      </span>

                      <button
                        type="button"
                        className={`card-heart-btn ${isFav ? "favorited" : ""}`}
                        title={isFav ? "Remove favorite" : "Save restaurant"}
                        onClick={(e) => toggleFavoriteRestaurant(e, rest.id, rest.name)}
                      >
                        <Heart size={15} fill={isFav ? "#EF4444" : "none"} color={isFav ? "#EF4444" : "#ffffff"} />
                      </button>
                    </div>

                    {/* Bottom Floating Delivery & Tag Badges */}
                    <div className="cover-bottom-badges-row">
                      <span className="delivery-speed-pill">
                        <Zap size={11} className="zap-mini" />
                        <span>{rest.deliveryTime}</span>
                      </span>
                      {rest.pureVeg && (
                        <span className="pure-veg-banner-pill">🌱 100% PURE VEG</span>
                      )}
                    </div>

                    {/* Active Promo Ribbon */}
                    {rest.offer && (
                      <div className="card-promo-strip">
                        <Tag size={12} className="tag-icon" />
                        <span>{rest.offer}</span>
                      </div>
                    )}
                  </div>

                  {/* Card Content Information */}
                  <div className="card-body-content">
                    <div className="card-header-line">
                      <div className="name-verified-wrap">
                        <h3 className="restaurant-title">{rest.name}</h3>
                        <ShieldCheck size={15} className="verified-shield" title="Verified FoodHub Kitchen" />
                      </div>
                      <span className="restaurant-tag-badge">{rest.tag}</span>
                    </div>

                    <p className="card-cuisine-line">{rest.cuisine}</p>

                    <div className="card-location-meta">
                      <MapPin size={12} className="pin-mini" />
                      <span>{rest.location}</span>
                    </div>

                    {/* Signature Dishes Preview */}
                    <div className="signature-dishes-chips-row">
                      <small className="chips-label">Popular:</small>
                      {rest.signatureDishes.slice(0, 2).map((dish) => (
                        <span key={dish.id} className="dish-chip">
                          {dish.name}
                        </span>
                      ))}
                    </div>

                    {/* Card Price & Action Footer */}
                    <div className="card-footer-action-row">
                      <div className="cost-for-two-block">
                        <small>Avg Cost</small>
                        <strong>₹{rest.costForTwo} for two</strong>
                      </div>

                      <div className="card-btns-group">
                        <button
                          type="button"
                          className="btn-quick-view-menu"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewRestaurant(rest);
                          }}
                        >
                          <Eye size={13} />
                          <span>Quick Menu</span>
                        </button>

                        <button
                          type="button"
                          className="btn-order-from-kitchen"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewRestaurant(rest);
                          }}
                        >
                          <span>Order →</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ========================================================= */}
        {/* BOTTOM LUXURY BRAND TRUST SECTION                         */}
        {/* ========================================================= */}
        <section className="restaurants-trust-strip">
          <div className="trust-col">
            <span className="trust-icon-wrap"><Zap size={20} /></span>
            <strong>30 Mins or Free</strong>
            <small>Express kitchen preparation &amp; hot packaging</small>
          </div>
          <div className="trust-col">
            <span className="trust-icon-wrap"><ShieldCheck size={20} /></span>
            <strong>100% Certified Clean</strong>
            <small>FSSAI inspected &amp; temperature monitored</small>
          </div>
          <div className="trust-col">
            <span className="trust-icon-wrap"><Award size={20} /></span>
            <strong>Handcrafted Quality</strong>
            <small>Top-rated Chennai chefs &amp; heritage recipes</small>
          </div>
          <div className="trust-col">
            <span className="trust-icon-wrap"><Sparkles size={20} /></span>
            <strong>VIP Perks Enabled</strong>
            <small>₹0 delivery fee &amp; exclusive member coupons</small>
          </div>
        </section>
      </main>

      {/* ========================================================= */}
      {/* RESTAURANT QUICK-VIEW MENU MODAL                          */}
      {/* ========================================================= */}
      <AnimatePresence>
        {previewRestaurant && (
          <div
            className="restaurants-modal-overlay"
            onClick={() => setPreviewRestaurant(null)}
          >
            <motion.div
              className="quick-menu-modal-card"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              {/* Modal Cover Header */}
              <div className="modal-cover-header">
                <img
                  src={previewRestaurant.bannerImage}
                  alt={previewRestaurant.name}
                  className="modal-cover-photo"
                />
                <button
                  type="button"
                  className="modal-close-round-btn"
                  onClick={() => setPreviewRestaurant(null)}
                >
                  <X size={18} />
                </button>
                <div className="modal-header-gradient" />
                <div className="modal-rest-headline">
                  <h2>{previewRestaurant.name}</h2>
                  <p>{previewRestaurant.cuisine} • {previewRestaurant.location}</p>
                </div>
              </div>

              {/* Quick Details Bar */}
              <div className="modal-stats-bar">
                <div className="modal-stat-box">
                  <Star size={14} fill="#F59E0B" color="#F59E0B" />
                  <strong>{previewRestaurant.rating}</strong>
                  <small>({previewRestaurant.reviewCount})</small>
                </div>
                <div className="modal-stat-box">
                  <Clock size={14} className="clock-blue" />
                  <strong>{previewRestaurant.deliveryTime}</strong>
                  <small>Express</small>
                </div>
                <div className="modal-stat-box">
                  <Tag size={14} className="tag-green" />
                  <strong>Min ₹{previewRestaurant.minOrder}</strong>
                  <small>Order value</small>
                </div>
              </div>

              {/* Signature Dishes List */}
              <div className="modal-dishes-body">
                <h3 className="section-title">Signature Menu Specials</h3>
                <div className="modal-dishes-stack">
                  {previewRestaurant.signatureDishes.map((dish) => {
                    const inCartCount = cartItems?.[dish.id] || 0;
                    return (
                      <div key={dish.id} className="modal-dish-item-row">
                        <div className="dish-veg-type-dot">
                          <span className={`veg-dot ${dish.isVeg ? "veg" : "non-veg"}`} />
                        </div>
                        <div className="dish-info-column">
                          <strong className="dish-name">{dish.name}</strong>
                          <p className="dish-desc">{dish.desc}</p>
                          <span className="dish-price">₹{dish.price}</span>
                        </div>
                        <div className="dish-add-action-box">
                          {inCartCount === 0 ? (
                            <button
                              type="button"
                              className="btn-dish-add"
                              onClick={() => {
                                const found = (food_list || []).find((f) => f.name.toLowerCase().includes(dish.name.toLowerCase().split(" ")[0]));
                                const idToUse = found ? found.id : "1";
                                addToCart(idToUse);
                                showToast(`Added ${dish.name} to your basket!`);
                              }}
                            >
                              <Plus size={13} />
                              <span>Add</span>
                            </button>
                          ) : (
                            <div className="quantity-counter-box">
                              <button
                                type="button"
                                className="qty-btn"
                                onClick={() => {
                                  // remove
                                  showToast(`Updated ${dish.name}`);
                                }}
                              >
                                <Minus size={12} />
                              </button>
                              <span className="qty-number">{inCartCount}</span>
                              <button
                                type="button"
                                className="qty-btn"
                                onClick={() => {
                                  const found = (food_list || []).find((f) => f.name.toLowerCase().includes(dish.name.toLowerCase().split(" ")[0]));
                                  const idToUse = found ? found.id : "1";
                                  addToCart(idToUse);
                                  showToast(`Added another ${dish.name}!`);
                                }}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer CTA */}
              <div className="modal-footer-cta-row">
                <div className="modal-basket-summary">
                  <ShoppingBag size={18} className="basket-icon-orange" />
                  <div>
                    <strong>{cartTotalCount} item{cartTotalCount !== 1 ? "s" : ""} in basket</strong>
                    <small>VIP ₹0 Delivery Applied</small>
                  </div>
                </div>

                <div className="modal-btns-group">
                  <button
                    type="button"
                    className="btn-cancel-modal"
                    onClick={() => setPreviewRestaurant(null)}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="btn-primary-orange"
                    onClick={() => {
                      setPreviewRestaurant(null);
                      navigate("/order");
                    }}
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Restaurants;
