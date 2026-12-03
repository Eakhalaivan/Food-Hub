import React, { useEffect, useState, useContext, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Star,
  Zap,
  ShieldCheck,
  Award,
  Sparkles,
  Heart,
  Tag,
  Eye,
  Utensils,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Check,
  Clock,
  Percent,
  CreditCard,
  Gift,
  Copy,
  ChevronDown,
  Info,
  ArrowRight,
  ExternalLink,
  Phone,
  Navigation,
  RotateCw,
  ShoppingBag,
  Filter,
  CheckCircle2,
  FileText,
  Printer,
} from "lucide-react";
import API from "../shared/services/api";
import { StoreContext } from "../context/StoreContext";
import { food_list as staticFoodList } from "../assets/assets/frontend_assets/assets";
import { HERO_VIDEOS } from "../components/Header/Header";
import {
  delay,
  withTimeout,
  retryAsync,
  parallelSettled,
  preloadVideoPromise,
} from "../shared/utils/asyncUtils";
import "./feedme.css";
import "../pages/Offers/OffersPage.css";
import ReceiptPrinterModal from "../shared/components/ReceiptPrinter/ReceiptPrinterModal";
import TaxInvoiceModal from "../shared/components/TaxInvoice/TaxInvoiceModal";

const resolveFoodImage = (imgSrc, id) => {
  if (!imgSrc) {
    const num = id ? ((Number(id) - 1) % 32) + 1 : 1;
    return `/images/foods/food_${num}.png`;
  }
  if (typeof imgSrc === "string" && (imgSrc.includes("cloudinary.com") || imgSrc.includes("food_"))) {
    const match = imgSrc.match(/food_(\d+)\.png/);
    if (match) return `/images/foods/food_${match[1]}.png`;
  }
  if (typeof imgSrc === "string" && imgSrc.startsWith("http://localhost:4000/uploads/")) {
    const filename = imgSrc.replace("http://localhost:4000/uploads/", "");
    return `/images/foods/${filename}`;
  }
  if (typeof imgSrc === "string" && imgSrc.startsWith("/uploads/")) {
    const filename = imgSrc.replace("/uploads/", "");
    return `/images/foods/${filename}`;
  }
  return imgSrc;
};

const DEFAULT_CUSTOMER_RESTAURANTS = [
  {
    id: 1,
    name: "Biryani House & Royal Tandoor",
    slug: "biryani-house",
    cuisine: "Biryani • North Indian • Mughlai",
    cuisineCategory: "biryani",
    rating: 4.9,
    reviewCount: "14.2k+",
    avg_delivery_time: 22,
    deliveryTime: "20-25 mins",
    min_order: 149,
    costForTwo: 350,
    address: "T. Nagar, Chennai • 1.8 km",
    banner_image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/checkout-thumb-biryani.png",
    offer: "50% OFF up to ₹100 • Use BIRYANI50",
    pureVeg: false,
    tag: "Bestseller",
    isGourmet: true,
    signatureDishes: [
      { id: "1", name: "Royal Chicken Dum Biryani", price: 220, isVeg: false, desc: "Aromatic aged basmati cooked with tender chicken and saffron herbs." },
      { id: "2", name: "Tandoori Chicken Platter", price: 260, isVeg: false, desc: "Smoky charcoal tandoori chicken served with mint chutney." },
      { id: "3", name: "Mirchi Ka Salan & Raita", price: 60, isVeg: true, desc: "Traditional Hyderabadi peanut sesame curry with seasoned raita." },
    ],
  },
  {
    id: 2,
    name: "Milano Artisan Pizza & Pasta",
    slug: "milano-pizza",
    cuisine: "Italian • Pizza • Gourmet Pasta",
    cuisineCategory: "italian",
    rating: 4.8,
    reviewCount: "8.4k+",
    avg_delivery_time: 28,
    deliveryTime: "25-30 mins",
    min_order: 199,
    costForTwo: 450,
    address: "Nungambakkam, Chennai • 2.6 km",
    banner_image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_9.png",
    offer: "FLAT ₹125 OFF on Woodfired Pizzas",
    pureVeg: false,
    tag: "Chef's Choice",
    isGourmet: true,
    signatureDishes: [
      { id: "9", name: "Truffle Mushroom Stonebaked Pizza", price: 340, isVeg: true, desc: "Wild forest mushrooms, truffle glaze, and fresh buffalo mozzarella." },
      { id: "10", name: "Creamy Chicken Alfredo Penne", price: 290, isVeg: false, desc: "Al dente penne pasta tossed in rich parmesan cream sauce." },
      { id: "11", name: "Crispy Garlic Breadsticks", price: 120, isVeg: true, desc: "Warm artisan bread with roasted garlic butter and herbs." },
    ],
  },
  {
    id: 3,
    name: "The Royal Green Bowl (100% Organic)",
    slug: "royal-green-bowl",
    cuisine: "Healthy Salads • Organic Bowls • Vegan",
    cuisineCategory: "healthy",
    rating: 4.8,
    reviewCount: "5.2k+",
    avg_delivery_time: 18,
    deliveryTime: "15-20 mins",
    min_order: 149,
    costForTwo: 300,
    address: "Alwarpet, Chennai • 2.1 km",
    banner_image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_1.png",
    offer: "FREE EXPRESS DELIVERY • VIP Perk",
    pureVeg: true,
    tag: "Healthy Pick",
    isGourmet: false,
    signatureDishes: [
      { id: "1", name: "Mediterranean Greek Salad Bowl", price: 180, isVeg: true, desc: "Crisp cucumbers, kalamata olives, cherry tomatoes & Greek feta." },
      { id: "3", name: "Avocado & Quinoa Power Bowl", price: 210, isVeg: true, desc: "Hass avocado, tri-color quinoa, roasted pumpkin seeds & lemon tahini." },
      { id: "5", name: "Fresh Detox Cold Pressed Juice", price: 90, isVeg: true, desc: "Apple, beetroot, carrot and ginger cold-extracted daily." },
    ],
  },
  {
    id: 4,
    name: "Tokyo Ramen & Sushi Bar",
    slug: "tokyo-ramen-sushi",
    cuisine: "Japanese • Asian • Sushi & Dimsum",
    cuisineCategory: "asian",
    rating: 4.9,
    reviewCount: "6.1k+",
    avg_delivery_time: 32,
    deliveryTime: "30-35 mins",
    min_order: 249,
    costForTwo: 650,
    address: "RA Puram, Chennai • 3.5 km",
    banner_image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_12.png",
    offer: "Complimentary Edamame on ₹499+",
    pureVeg: false,
    tag: "Authentic Asian",
    isGourmet: true,
    signatureDishes: [
      { id: "12", name: "Rich Tonkotsu Pork Ramen", price: 380, isVeg: false, desc: "24-hr simmered pork broth, soft ajitsuke egg, nori & wavy noodles." },
      { id: "13", name: "Spicy Salmon Maki Roll (8 pcs)", price: 420, isVeg: false, desc: "Fresh Atlantic salmon, sriracha mayo, cucumber & tobiko caviar." },
      { id: "14", name: "Steamed Prawn & Chive Dimsums", price: 260, isVeg: false, desc: "Hand-pleated crystal dimsums served with chili garlic dip." },
    ],
  },
  {
    id: 5,
    name: "Spice Garden Chettinad & Grills",
    slug: "spice-garden",
    cuisine: "Chettinad • South Indian • Biryani & Curries",
    cuisineCategory: "south_indian",
    rating: 4.7,
    reviewCount: "9.8k+",
    avg_delivery_time: 24,
    deliveryTime: "20-25 mins",
    min_order: 149,
    costForTwo: 380,
    address: "Mylapore, Chennai • 1.9 km",
    banner_image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_4.png",
    offer: "20% OFF with code CHETTINAD20",
    pureVeg: false,
    tag: "Local Legend",
    isGourmet: false,
    signatureDishes: [
      { id: "4", name: "Authentic Chettinad Pepper Chicken", price: 240, isVeg: false, desc: "Roasted whole peppercorns, shallots & stone-ground masala." },
      { id: "6", name: "Mutton Sukka Varuval", price: 320, isVeg: false, desc: "Slow braised tender goat chunks browned in village spices." },
      { id: "7", name: "Flaky Malabar Parotta (2 pcs)", price: 60, isVeg: true, desc: "Layered, golden griddled artisan flatbreads." },
    ],
  },
  {
    id: 6,
    name: "Madras Tiffin Room (Authentic 1952)",
    slug: "madras-tiffin-room",
    cuisine: "South Indian • Pure Veg Tiffin • Filter Coffee",
    cuisineCategory: "south_indian",
    rating: 4.9,
    reviewCount: "22.5k+",
    avg_delivery_time: 15,
    deliveryTime: "12-18 mins",
    min_order: 99,
    costForTwo: 220,
    address: "T. Nagar, Chennai • 0.9 km",
    banner_image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_8.png",
    offer: "FREE Filter Coffee on Breakfast orders",
    pureVeg: true,
    tag: "Heritage Since 1952",
    isGourmet: false,
    signatureDishes: [
      { id: "8", name: "Ghee Podi Crispy Roast Dosa", price: 110, isVeg: true, desc: "Crisped in pure golden ghee, dusted with gunpowder spice." },
      { id: "9", name: "Steaming Button Ghee Idlis (14 pcs)", price: 95, isVeg: true, desc: "Mini melt-in-mouth rice cakes swimming in hot sambar." },
      { id: "10", name: "Kumbakonam Degree Filter Coffee", price: 45, isVeg: true, desc: "Traditional dark roast chicory decoction frothed in pure milk." },
    ],
  },
  {
    id: 7,
    name: "Sweet Craving Gourmet Bakery",
    slug: "sweet-craving-bakery",
    cuisine: "Desserts • Artisanal Cakes • Pastries",
    cuisineCategory: "desserts",
    rating: 4.8,
    reviewCount: "4.9k+",
    avg_delivery_time: 20,
    deliveryTime: "15-20 mins",
    min_order: 149,
    costForTwo: 320,
    address: "Besant Nagar, Chennai • 2.4 km",
    banner_image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_17.png",
    offer: "BUY 1 GET 1 on Cupcakes Today",
    pureVeg: true,
    tag: "Dessert Haven",
    isGourmet: true,
    signatureDishes: [
      { id: "17", name: "Belgian Dark Chocolate Molten Lava Cake", price: 160, isVeg: true, desc: "Warm gooey center filled with 70% single-origin chocolate." },
      { id: "18", name: "New York Baked Cheesecake Slice", price: 190, isVeg: true, desc: "Classic dense cream cheese on a buttery graham cracker crust." },
      { id: "19", name: "Red Velvet Cream Cheese Jar Cake", price: 140, isVeg: true, desc: "Layered buttermilk sponge with vanilla cream cheese frosting." },
    ],
  },
  {
    id: 8,
    name: "Burger Bistro & Craft Shakes",
    slug: "burger-bistro",
    cuisine: "American Burgers • Crispy Fries • Thick Shakes",
    cuisineCategory: "burgers",
    rating: 4.7,
    reviewCount: "7.1k+",
    avg_delivery_time: 22,
    deliveryTime: "18-24 mins",
    min_order: 149,
    costForTwo: 400,
    address: "Adyar, Chennai • 2.2 km",
    banner_image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
    logoImage: "/food_21.png",
    offer: "Combo Meal with Fries & Shake at ₹299",
    pureVeg: false,
    tag: "Top Rated Burgers",
    isGourmet: false,
    signatureDishes: [
      { id: "21", name: "Smoky BBQ Crispy Chicken Burger", price: 220, isVeg: false, desc: "Double-crunch chicken patty, hickory BBQ sauce, cheddar & brioche." },
      { id: "22", name: "Loaded Truffle Parmesan Fries", price: 150, isVeg: true, desc: "Skin-on fries tossed with truffle oil, garlic & parmesan shavings." },
      { id: "23", name: "Nutella Hazelnut Overload Shake", price: 180, isVeg: true, desc: "Creamy thick shake blended with roasted hazelnuts & dark cocoa." },
    ],
  },
];

const DEFAULT_CATEGORIES = [
  { id: 1, name: "Salad", icon: "🥗" },
  { id: 2, name: "Rolls", icon: "🌯" },
  { id: 3, name: "Deserts", icon: "🍨" },
  { id: 4, name: "Sandwich", icon: "🥪" },
  { id: 5, name: "Cake", icon: "🍰" },
  { id: 6, name: "Pure Veg", icon: "🌱" },
  { id: 7, name: "Pasta", icon: "🍝" },
  { id: 8, name: "Noodles", icon: "🍜" },
  { id: 9, name: "Biryani", icon: "🍗" },
  { id: 10, name: "South Indian", icon: "🍛" },
  { id: 11, name: "Burgers", icon: "🍔" },
];

const DEFAULT_CUSTOMER_ORDERS = [
  {
    id: 8492,
    order_number: "FH-2026-8492",
    restaurant_name: "Royal Tandoor & Biryani Kitchen",
    restaurant_address: "100ft Road, Indiranagar, Bengaluru",
    restaurant_image: "/checkout-thumb-biryani.png",
    status: "PICKED_UP",
    delivery_step: 4, // 1: Confirmed, 2: Kitchen, 3: Sealed, 4: En Route, 5: Delivered
    estimated_delivery: "15 - 18 mins",
    expected_time: "12:15 PM",
    payment_method: "UPI (Paytm)",
    total_amount: 417.25,
    subtotal: 445.0,
    delivery_fee: 0,
    tax: 22.25,
    discount: 50.0,
    delivery_address: "Flat 402, Sunshine Heights, 12th Main, Indiranagar, Bengaluru - 560038",
    delivery_otp: "4821",
    createdAt: new Date().toISOString(),
    rider: {
      name: "Alex Thunder",
      phone: "+91 91234 56780",
      rating: "4.9 ⭐",
      trips: "1,420+ rides",
      vehicle: "Hero Electric Flash (KA-04-EA-4821)",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      speed: "26 km/h",
    },
    orderItems: [
      { id: 1, item_name: "Royal Dum Handi Biryani (Charcoal Cooked)", quantity: 1, price: 280, total: 280 },
      { id: 2, item_name: "Garlic Butter Naan (2 pcs)", quantity: 2, price: 60, total: 120 },
      { id: 3, item_name: "Kumbakonam Degree Filter Coffee", quantity: 1, price: 45, total: 45 },
    ],
  },
  {
    id: 1042,
    order_number: "FH-2026-1042",
    restaurant_name: "Biryani House (Authentic Dum & Tandoor)",
    restaurant_address: "12/4, 100ft Road, Anna Nagar, Chennai",
    restaurant_image: "/checkout-thumb-biryani.png",
    status: "DELIVERED",
    delivery_step: 5,
    estimated_delivery: "Delivered at 1:45 PM",
    payment_method: "Credit / Debit Card (•••• 4289)",
    total_amount: 275.0,
    subtotal: 250.0,
    delivery_fee: 0,
    tax: 15.0,
    discount: 25.0,
    delivery_address: "Flat 4B, Emerald Heights, 123 Anna Salai, T. Nagar, Chennai - 600017",
    delivery_otp: "1042",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    orderItems: [
      { id: 1, item_name: "Royal Chicken Dum Biryani", quantity: 1, price: 220, total: 220 },
      { id: 2, item_name: "Chilled Coca Cola Can (330ml)", quantity: 1, price: 30, total: 30 },
    ],
  },
  {
    id: 1028,
    order_number: "FH-2026-1028",
    restaurant_name: "The Royal Green Bowl",
    restaurant_address: "Alwarpet, Chennai • 3.2 km",
    restaurant_image: "/food_1.png",
    status: "DELIVERED",
    delivery_step: 5,
    estimated_delivery: "Delivered Yesterday",
    payment_method: "UPI (Google Pay)",
    total_amount: 320.0,
    subtotal: 320.0,
    delivery_fee: 0,
    tax: 16.0,
    discount: 0,
    delivery_address: "Flat 4B, Emerald Heights, 123 Anna Salai, T. Nagar, Chennai - 600017",
    delivery_otp: "9812",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    orderItems: [
      { id: 1, item_name: "Mediterranean Greek Salad", quantity: 1, price: 180, total: 180 },
      { id: 2, item_name: "Crispy Clover Salad Bowl", quantity: 1, price: 140, total: 140 },
    ],
  },
];

const DEFAULT_ITEMS = (staticFoodList || []).map((it) => ({
  ...it,
  id: String(it._id || it.id),
  availability: true,
  stock_quantity: 50,
  food_type: it.category === "Pure Veg" || it.category === "Salad" ? "VEG" : "NON_VEG",
}));

const FEEDME_COUPONS = [
  {
    id: "c1",
    code: "WELCOME50",
    category: "percent",
    title: "50% OFF Up to ₹150",
    subtitle: "New FoodHub Member Special",
    minOrder: 199,
    maxDiscount: 150,
    validUntil: "30 Nov 2026",
    badge: "First Order",
    badgeColor: "orange",
    description: "Enjoy half off on your debut culinary journey with FoodHub. Valid across all 150+ verified kitchens.",
    terms: "Valid once per customer on their first completed food order. Minimum cart value of ₹199.",
  },
  {
    id: "c2",
    code: "FOODHUB100",
    category: "flat",
    title: "Flat ₹100 Instant Discount",
    subtitle: "Gourmet Weekday Delight",
    minOrder: 399,
    maxDiscount: 100,
    validUntil: "28 Nov 2026",
    badge: "Trending",
    badgeColor: "gold",
    description: "Get flat ₹100 off on any lunch or dinner order above ₹399 from any cloud kitchen or restaurant.",
    terms: "Applicable on all food orders exceeding ₹399. Valid twice per week per registered user.",
  },
  {
    id: "c3",
    code: "BIRYANI50",
    category: "percent",
    title: "50% OFF on Dum Biryanis",
    subtitle: "Royal Tandoor & Feast",
    minOrder: 249,
    maxDiscount: 125,
    validUntil: "25 Nov 2026",
    badge: "Chef Special",
    badgeColor: "emerald",
    description: "Feast on fragrant dum biryanis, tandoori platters, and kebabs at an irresistible half-price rate.",
    terms: "Valid on all biryani and tandoori specialty items. Maximum cashback savings capped at ₹125.",
  },
  {
    id: "c4",
    code: "PAYTMUPI",
    category: "bank",
    title: "Flat ₹75 UPI Cashback",
    subtitle: "Paytm & Instant UPI Payment",
    minOrder: 299,
    maxDiscount: 75,
    validUntil: "15 Dec 2026",
    badge: "UPI Exclusive",
    badgeColor: "blue",
    description: "Pay using any UPI app (GPay, PhonePe, Paytm) and get flat ₹75 credited to your FoodHub wallet.",
    terms: "Valid on minimum transaction of ₹299 paid via UPI gateway. Cashback credited within 24 hours.",
  },
  {
    id: "c5",
    code: "B1G1PIZZA",
    category: "bogo",
    title: "BUY 1 GET 1 FREE",
    subtitle: "Woodfired Artisan Pizzas",
    minOrder: 349,
    maxDiscount: 350,
    validUntil: "22 Nov 2026",
    badge: "Double Treat",
    badgeColor: "purple",
    description: "Order any 11-inch sourdough pizza and receive a second chef-selected pizza completely free of cost.",
    terms: "Discount applies to equal or lower-priced pizza in cart. Applicable at Milano and Italian ovens.",
  },
  {
    id: "c6",
    code: "FREEDELIVERY",
    category: "flat",
    title: "100% Free Express Delivery",
    subtitle: "Flash 25-Min Dispatch",
    minOrder: 199,
    maxDiscount: 45,
    validUntil: "31 Dec 2026",
    badge: "Unlimited",
    badgeColor: "green",
    description: "Save on delivery fees. Zero surge pricing, zero packaging surcharge on orders above ₹199.",
    terms: "Valid across all delivery zones up to 10 km. No limit on coupon applications.",
  },
  {
    id: "c7",
    code: "HDFC125",
    category: "bank",
    title: "15% OFF with HDFC Cards",
    subtitle: "HDFC Bank Credit & Debit Cards",
    minOrder: 499,
    maxDiscount: 150,
    validUntil: "10 Dec 2026",
    badge: "Bank Partner",
    badgeColor: "blue",
    description: "Use your HDFC Bank credit or debit card at checkout for an instant 15% discount deduction.",
    terms: "Valid on Friday, Saturday, and Sunday. Once per card per weekend cycle.",
  },
  {
    id: "c8",
    code: "PARTY500",
    category: "flat",
    title: "Flat ₹500 OFF Big Feasts",
    subtitle: "Catering & Group Gatherings",
    minOrder: 1499,
    maxDiscount: 500,
    validUntil: "31 Dec 2026",
    badge: "Mega Saver",
    badgeColor: "orange",
    description: "Host office parties, game nights, or family get-togethers with ₹500 off on large bulk orders.",
    terms: "Minimum cart total of ₹1,499. Includes priority thermal container dispatch.",
  },
];

const FeedMeApp = ({ setShowLogin }) => {
  const navigate = useNavigate();
  const { cartItems, addToCart, removeFromCart, getTotalCartAmount } = useContext(StoreContext);

  // States
  const [restaurants, setRestaurants] = useState(() => DEFAULT_CUSTOMER_RESTAURANTS);
  const [items, setItems] = useState(() => DEFAULT_ITEMS);
  const [categories, setCategories] = useState(() => DEFAULT_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentLocation, setCurrentLocation] = useState("Indiranagar, Bengaluru");
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [activeTab, setActiveTab] = useState("explore"); // explore, restaurants, rewards, orders, reviews, profile
  const [userOrders, setUserOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("foodhub_user_orders");
      return saved ? JSON.parse(saved) : DEFAULT_CUSTOMER_ORDERS;
    } catch {
      return DEFAULT_CUSTOMER_ORDERS;
    }
  });
  const [orderFilterTab, setOrderFilterTab] = useState("all"); // "all" | "active" | "delivered"
  const [orderSearchText, setOrderSearchText] = useState("");
  const [reviewsList, setReviewsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dedicated Restaurants Tab Interactive Filtering & Sorting
  const [restSearchQuery, setRestSearchQuery] = useState("");
  const [restCuisineFilter, setRestCuisineFilter] = useState("ALL");
  const [restSortBy, setRestSortBy] = useState("rating"); // "rating" | "fastest" | "cost_low" | "cost_high"
  const [restPureVegFilter, setRestPureVegFilter] = useState(false);
  const [restFastDeliveryFilter, setRestFastDeliveryFilter] = useState(false);
  const [restTopRatedFilter, setRestTopRatedFilter] = useState(false);
  const [favRestIds, setFavRestIds] = useState(() => [1, 2]);

  const toggleFavoriteRestaurant = (id, e) => {
    e?.stopPropagation();
    setFavRestIds((prev) =>
      prev.includes(id) ? prev.filter((rId) => rId !== id) : [...prev, id]
    );
  };

  const activeRestaurantFleet = restaurants && restaurants.length > 0 ? restaurants : DEFAULT_CUSTOMER_RESTAURANTS;

  const customerFilteredRestaurants = useMemo(() => {
    let list = [...activeRestaurantFleet];

    // Search query filter
    if (restSearchQuery.trim()) {
      const q = restSearchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.name?.toLowerCase().includes(q) ||
          r.cuisine?.toLowerCase().includes(q) ||
          r.address?.toLowerCase().includes(q) ||
          r.signatureDishes?.some((d) => d.name.toLowerCase().includes(q))
      );
    }

    // Cuisine filter
    if (restCuisineFilter !== "ALL") {
      list = list.filter((r) => {
        if (r.cuisineCategory) return r.cuisineCategory === restCuisineFilter;
        return r.cuisine?.toLowerCase().includes(restCuisineFilter.toLowerCase());
      });
    }

    // Pure veg filter
    if (restPureVegFilter) {
      list = list.filter((r) => r.pureVeg);
    }

    // Fast delivery (< 25 mins)
    if (restFastDeliveryFilter) {
      list = list.filter((r) => (r.avg_delivery_time || 30) <= 25);
    }

    // Top rated (>= 4.8)
    if (restTopRatedFilter) {
      list = list.filter((r) => (r.rating || 0) >= 4.8);
    }

    // Sorting
    list.sort((a, b) => {
      if (restSortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      if (restSortBy === "fastest") return (a.avg_delivery_time || 30) - (b.avg_delivery_time || 30);
      if (restSortBy === "cost_low") return (a.costForTwo || 300) - (b.costForTwo || 300);
      if (restSortBy === "cost_high") return (b.costForTwo || 300) - (a.costForTwo || 300);
      return 0;
    });

    return list;
  }, [
    activeRestaurantFleet,
    restSearchQuery,
    restCuisineFilter,
    restPureVegFilter,
    restFastDeliveryFilter,
    restTopRatedFilter,
    restSortBy,
  ]);

  // Invoice & Saved Addresses States
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [thermalPrinterOrder, setThermalPrinterOrder] = useState(null);
  const [isLoadingInvoice, setIsLoadingInvoice] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [newAddrLabel, setNewAddrLabel] = useState("Home");
  const [newAddrLine, setNewAddrLine] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("Bengaluru");
  const [newAddrPincode, setNewAddrPincode] = useState("560038");
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);

  // Rewards State
  const [loyaltyPoints, setLoyaltyPoints] = useState(350);
  const [referralCode] = useState("FOODHUB50");

  // Offers & Vouchers State
  const [offerCategory, setOfferCategory] = useState("all");
  const [copiedOfferCode, setCopiedOfferCode] = useState(null);
  const [appliedOfferCode, setAppliedOfferCode] = useState(() => {
    try {
      const saved = localStorage.getItem("appliedCoupon");
      return saved ? JSON.parse(saved)?.code : null;
    } catch {
      return null;
    }
  });
  const [offerToast, setOfferToast] = useState(null);
  const [expandedOfferTermsId, setExpandedOfferTermsId] = useState(null);

  const showOfferToast = (msg) => {
    setOfferToast(msg);
    setTimeout(() => setOfferToast(null), 3000);
  };

  const copyOfferCode = (code, e) => {
    e?.stopPropagation();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopiedOfferCode(code);
    showOfferToast(`Coupon code "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedOfferCode(null), 2500);
  };

  const applyOfferCoupon = (coupon, e) => {
    e?.stopPropagation();
    localStorage.setItem("appliedCoupon", JSON.stringify(coupon));
    setAppliedOfferCode(coupon.code);
    showOfferToast(`🎉 "${coupon.code}" activated for your checkout!`);
  };

  const filteredTabCoupons = FEEDME_COUPONS.filter((c) => {
    if (offerCategory === "all") return true;
    return c.category === offerCategory;
  });

  // Live Orders & Telemetry Computations
  const isOrderActive = (ord) => {
    const st = String(ord?.status || "").toUpperCase();
    return (
      st === "PENDING" ||
      st === "PREPARING" ||
      st === "ACCEPTED" ||
      st === "PICKED_UP" ||
      st === "ON THE WAY" ||
      st === "NEW" ||
      st === "READY_FOR_PICKUP"
    );
  };

  const activeOrdersCount = userOrders.filter(isOrderActive).length;
  const primaryLiveOrder = userOrders.find(isOrderActive) || null;

  const filteredDisplayOrders = userOrders.filter((ord) => {
    if (orderFilterTab === "active" && !isOrderActive(ord)) return false;
    if (orderFilterTab === "delivered" && isOrderActive(ord)) return false;

    if (orderSearchText.trim()) {
      const q = orderSearchText.toLowerCase();
      const matchId = String(ord.id || ord.order_number || "").toLowerCase().includes(q);
      const matchRest = String(ord.restaurant_name || ord.restaurant?.name || "").toLowerCase().includes(q);
      const itemsList = ord.orderItems || ord.items || [];
      const matchItems = itemsList.some((it) =>
        String(it.item_name || it.name || "").toLowerCase().includes(q)
      );
      return matchId || matchRest || matchItems;
    }
    return true;
  });

  const [copiedOtpId, setCopiedOtpId] = useState(null);
  const handleCopyOrderOtp = (otp, ordId, e) => {
    e?.stopPropagation();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(otp);
    }
    setCopiedOtpId(ordId);
    showOfferToast(`Delivery OTP "${otp}" copied to clipboard!`);
    setTimeout(() => setCopiedOtpId(null), 2500);
  };

  // Hero Video State (Biryani, Thali, Gourmet, Pasta - Continuous 4-Video Loop)
  const [heroVideoIndex, setHeroVideoIndex] = useState(0);
  const [isHeroMuted, setIsHeroMuted] = useState(true);
  const [isHeroPlaying, setIsHeroPlaying] = useState(true);
  const [heroVideoFit, setHeroVideoFit] = useState("cover");
  const [showTheaterModal, setShowTheaterModal] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const heroVideoRef = useRef(null);
  const theaterVideoRef = useRef(null);
  const isAdvancingRef = useRef(false);

  // Advance to next video in continuous infinite loop: 1 -> 2 -> 3 -> 4 -> 1...
  const advanceToNextHeroVideo = () => {
    if (isAdvancingRef.current) return;
    isAdvancingRef.current = true;
    setHeroVideoIndex((prev) => (prev + 1) % HERO_VIDEOS.length);
    setTimeout(() => {
      isAdvancingRef.current = false;
    }, 600);
  };

  const advanceToPrevHeroVideo = () => {
    if (isAdvancingRef.current) return;
    isAdvancingRef.current = true;
    setHeroVideoIndex((prev) => (prev - 1 + HERO_VIDEOS.length) % HERO_VIDEOS.length);
    setTimeout(() => {
      isAdvancingRef.current = false;
    }, 600);
  };

  const selectHeroVideo = (index) => {
    if (index >= 0 && index < HERO_VIDEOS.length) {
      setHeroVideoIndex(index);
    }
  };

  const toggleHeroPlay = () => {
    if (!heroVideoRef.current) return;
    if (isHeroPlaying) {
      heroVideoRef.current.pause();
      setIsHeroPlaying(false);
    } else {
      heroVideoRef.current.play().catch(() => {});
      setIsHeroPlaying(true);
    }
  };

  const toggleHeroMute = () => {
    if (!heroVideoRef.current) return;
    heroVideoRef.current.muted = !isHeroMuted;
    setIsHeroMuted(!isHeroMuted);
  };

  const toggleVideoFit = () => {
    setHeroVideoFit((prev) => (prev === "cover" ? "contain" : "cover"));
  };

  const handleHeroTimeUpdate = () => {
    const video = heroVideoRef.current;
    if (!video || !video.duration) return;
    const current = video.currentTime;
    const duration = video.duration;
    if (duration > 0) {
      const pct = (current / duration) * 100;
      setVideoProgress(pct);

      // Continuous loop safeguard: advance to next video if within 0.25s of end
      if (duration > 1 && current >= duration - 0.25) {
        advanceToNextHeroVideo();
      }
    }
  };

  const handleHeroVideoEnd = () => {
    advanceToNextHeroVideo();
  };

  // Ensure background video plays smoothly whenever heroVideoIndex or isHeroMuted changes
  useEffect(() => {
    const video = heroVideoRef.current;
    if (video) {
      video.muted = isHeroMuted;
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.info("Hero video autoplay handled:", err.message);
        });
      }
      setIsHeroPlaying(true);
    }
  }, [heroVideoIndex, isHeroMuted]);

  // Side Navigation Drawer State
  const [sideNavOpen, setSideNavOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  });

  // Side navigation key listeners and body scroll lock
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSideNavOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sideNavOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [sideNavOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setCurrentUser(null);
    setSideNavOpen(false);
    window.location.reload();
  };

  // Food Customization Modal States
  const [selectedSize, setSelectedSize] = useState("Regular");
  const [selectedAddons, setSelectedAddons] = useState([]);

  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);
  const [asyncLoadStatus, setAsyncLoadStatus] = useState("idle");

  // Profile preferences
  const [isPureVeg, setIsPureVeg] = useState(false);
  const [spicePreference, setSpicePreference] = useState("MEDIUM");
  const [selectedHeroCategory, setSelectedHeroCategory] = useState("Biryani");

  const HERO_CATEGORIES = [
    { id: "biryani", name: "Biryani", icon: "🍲" },
    { id: "pizza", name: "Pizza", icon: "🍕" },
    { id: "burger", name: "Burger", icon: "🍔" },
    { id: "south-indian", name: "South Indian", icon: "🌽" },
    { id: "chinese", name: "Chinese", icon: "🍜" },
  ];

  // 1. Asynchronous initial loading using Promise.allSettled and retries
  useEffect(() => {
    loadHomeData();
    if (currentUser?.id) {
      fetchUserAddresses();
    }
  }, [currentUser?.id]);

  const fetchUserAddresses = async () => {
    if (!currentUser?.id) return;
    try {
      const token = localStorage.getItem("token");
      const res = await API.get(`/users/${currentUser.id}/addresses`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data && Array.isArray(res.data)) {
        setSavedAddresses(res.data);
      }
    } catch (e) {
      console.warn("Could not load addresses:", e);
    }
  };

  const handleViewInvoice = async (orderId) => {
    try {
      setIsLoadingInvoice(true);
      const res = await API.get(`/orders/${orderId}/invoice`).catch(() => null);
      const invData = res?.data || res;
      if (invData && typeof invData === "object" && (invData.items || invData.pricing || invData.orderId)) {
        setSelectedInvoice(invData);
        return;
      }
    } catch (e) {
      console.warn("Could not load remote invoice details, generating local invoice:", e);
    } finally {
      setIsLoadingInvoice(false);
    }

    // Local / localStorage lookup
    const localSaved = (() => {
      try {
        return JSON.parse(localStorage.getItem("foodhub_user_orders") || "[]");
      } catch {
        return [];
      }
    })();

    const foundOrder =
      userOrders.find((o) => String(o.id) === String(orderId)) ||
      localSaved.find((o) => String(o.id) === String(orderId)) ||
      {
        id: orderId || "1042",
        restaurant_name: "Biryani House (Authentic Dum & Tandoor)",
        restaurant_address: "12/4, 100ft Road, Anna Nagar, Chennai",
        delivery_address: "Flat 4B, Emerald Heights, 123 Anna Salai, T. Nagar, Chennai - 600017",
        payment_method: "UPI (Google Pay)",
        total_amount: 275.0,
        createdAt: new Date().toISOString(),
        items: [
          {
            item_name: "Royal Chicken Dum Biryani",
            quantity: 1,
            price: 220,
            variant: "Slow-cooked handi with Mirchi Ka Salan",
          },
          {
            item_name: "Garlic Butter Naan (2 pcs)",
            quantity: 1,
            price: 55,
            variant: "Tandoor baked with fresh garlic butter",
          },
        ],
        billing: {
          itemTotal: 275.0,
          deliveryFee: 0,
          platformFee: 10.0,
          taxGST: 15.0,
          discount: 25.0,
          finalTotal: 275.0,
        },
      };

    setSelectedInvoice(foundOrder);
  };

  const handleReorder = async (orderId) => {
    try {
      const res = await API.post(`/orders/${orderId}/reorder`);
      const itemsToReorder = res.data?.items || [];
      if (itemsToReorder.length > 0) {
        itemsToReorder.forEach((it) => {
          if (it.is_available) {
            addToCart(it.id);
          }
        });
        navigate("/cart");
      }
    } catch (e) {
      alert("Could not load items for reorder.");
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(4);
          const lng = pos.coords.longitude.toFixed(4);
          setCurrentLocation(`Live GPS (${lat}, ${lng}) - Indiranagar, Bengaluru`);
          setShowLocationModal(false);
        },
        () => {
          setCurrentLocation("Indiranagar, Bengaluru (Default GPS)");
          setShowLocationModal(false);
        }
      );
    } else {
      setCurrentLocation("Indiranagar, Bengaluru (Default GPS)");
      setShowLocationModal(false);
    }
  };

  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    if (!newAddrLine.trim() || !currentUser?.id) return;
    try {
      const token = localStorage.getItem("token");
      await API.post(`/users/${currentUser.id}/addresses`, {
        label: newAddrLabel,
        address_line: newAddrLine.trim(),
        city: newAddrCity.trim(),
        pincode: newAddrPincode.trim(),
        is_default: savedAddresses.length === 0,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setNewAddrLine("");
      setShowAddAddressForm(false);
      fetchUserAddresses();
    } catch (err) {
      alert("Error saving address");
    }
  };

  const handleDeleteAddress = async (addrId) => {
    if (!currentUser?.id) return;
    try {
      const token = localStorage.getItem("token");
      await API.delete(`/users/${currentUser.id}/addresses/${addrId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      fetchUserAddresses();
    } catch (err) {
      alert("Error deleting address");
    }
  };

  const handleSetDefaultAddress = async (addrId) => {
    if (!currentUser?.id) return;
    try {
      const token = localStorage.getItem("token");
      await API.put(`/users/${currentUser.id}/addresses/${addrId}/default`, {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      fetchUserAddresses();
    } catch (err) {
      alert("Error updating default address");
    }
  };

  // 2. Asynchronous commercial video preloading via Promise.all
  useEffect(() => {
    const preloadAllVideos = async () => {
      try {
        const tasks = HERO_VIDEOS.map((v) => preloadVideoPromise(v.src));
        await Promise.all(tasks);
        console.log("🎬 All commercial videos preloaded asynchronously via Promises.");
      } catch (err) {
        console.info("Video preloading note:", err.message);
      }
    };
    preloadAllVideos();
  }, []);

  /**
   * Asynchronous Method: loadHomeData
   * Demonstrates Promise.allSettled, withTimeout (Promise.race), and retryAsync.
   */
  const loadHomeData = async () => {
    try {
      setLoading(true);
      setAsyncLoadStatus("fetching");

      // Execute 5 concurrent asynchronous requests via Promise.allSettled
      const results = await parallelSettled({
        restaurants: withTimeout(retryAsync(() => API.get("/restaurants"), 2), 7000),
        items: withTimeout(retryAsync(() => API.get("/menus/items"), 2), 7000),
        categories: withTimeout(retryAsync(() => API.get("/menus/categories"), 2), 7000),
        orders: withTimeout(API.get("/orders"), 6000),
        reviews: withTimeout(API.get("/reviews?limit=10"), 4000),
      });

      if (results.restaurants.success && results.restaurants.data?.length > 0) {
        setRestaurants(results.restaurants.data);
      }
      if (results.items.success && results.items.data?.length > 0) {
        setItems(results.items.data);
      }
      if (results.categories.success && results.categories.data?.length > 0) {
        setCategories(results.categories.data);
      }
      if (results.orders.success) setUserOrders(results.orders.data || []);

      if (results.reviews.success && results.reviews.data?.length > 0) {
        setReviewsList(results.reviews.data);
      } else {
        setReviewsList([
          { id: 1, author_name: "Sarah Jenkins", rating: 5, comment: "Crispy thin crust and super fast delivery within 20 mins! 5 stars.", item_name: "Truffle Pizza", createdAt: "2026-11-10" },
          { id: 2, author_name: "Rahul Verma", rating: 5, comment: "Best Greek salad in Indiranagar, fresh lettuce and generous olives.", item_name: "Greek Salad", createdAt: "2026-11-11" },
          { id: 3, author_name: "Priya Nair", rating: 4, comment: "Very polite rider, warm food arrived with spill-free packaging.", item_name: "Chicken Pasta", createdAt: "2026-11-12" },
        ]);
      }

      setAsyncLoadStatus("success");
    } catch (err) {
      console.error("[Async Load Error]", err);
      setAsyncLoadStatus("error");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Asynchronous Method: refreshOrdersAsync
   * Demonstrates Promise-based polling and delayed state feedback.
   */
  const refreshOrdersAsync = async () => {
    try {
      setIsRefreshingOrders(true);
      const res = await withTimeout(API.get("/orders"), 5000);
      setUserOrders(res.data || []);
      await delay(400); // Promisified sleep for smooth UI feedback
    } catch (err) {
      console.error("[Async Orders Refresh Error]", err);
    } finally {
      setIsRefreshingOrders(false);
    }
  };

  const handleOpenFoodModal = (item) => {
    setSelectedFood(item);
    setSelectedSize("Regular");
    setSelectedAddons([]);
  };

  const handleAddCustomizedFood = () => {
    if (selectedFood) {
      addToCart(selectedFood.id);
      setSelectedFood(null);
    }
  };

  const toggleAddon = (addonName) => {
    if (selectedAddons.includes(addonName)) {
      setSelectedAddons(selectedAddons.filter((a) => a !== addonName));
    } else {
      setSelectedAddons([...selectedAddons, addonName]);
    }
  };

  /**
   * Asynchronous Method: handleAddReview
   * Demonstrates async/await, Promise resolution, and error handling.
   */
  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;

    try {
      setIsSubmittingReview(true);
      const payload = {
        rating: Number(newRating),
        comment: newReviewComment.trim(),
        item_name: "Recent Order",
      };

      // Asynchronous API call wrapped in Promise
      const res = await API.post("/reviews", payload).catch(() => ({
        data: {
          id: Date.now(),
          author_name: currentUser?.name || "You (Verified Customer)",
          ...payload,
          createdAt: new Date().toISOString().split("T")[0],
        },
      }));

      const newRev = res.data || {
        id: Date.now(),
        author_name: currentUser?.name || "You (Verified Customer)",
        ...payload,
        createdAt: new Date().toISOString().split("T")[0],
      };

      setReviewsList((prev) => [newRev, ...prev]);
      setNewReviewComment("");
      setReviewSuccess(true);

      // Await Promisified delay before dismissing toast
      await delay(3000);
      setReviewSuccess(false);
    } catch (err) {
      console.error("[Async Review Error]", err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Filtered Food List
  const filteredItems = items.filter((it) => {
    const target = activeCategory.toLowerCase();
    const matchesCat =
      activeCategory === "ALL" ||
      (it.category && it.category.toLowerCase() === target) ||
      (it.Category?.name && it.Category.name.toLowerCase() === target) ||
      String(it.category_id) === String(activeCategory) ||
      (it.name && it.name.toLowerCase().includes(target));
    const matchesSearch =
      !searchQuery.trim() ||
      it.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (it.description && it.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesVeg = !isPureVeg || it.food_type === "VEG" || it.category === "Pure Veg" || it.category === "Salad";
    return matchesCat && matchesSearch && matchesVeg;
  });

  const cartCount = Object.values(cartItems).reduce((sum, q) => sum + Number(q || 0), 0);

  return (
    <div className="feedme-wrapper">
      {/* ======================================================== */}
      {/* SLIDE-OUT SIDE NAVIGATION BAR (DRAWER) */}
      {/* ======================================================== */}
      <div
        className={`feedme-sidenav-backdrop ${sideNavOpen ? "open" : ""}`}
        onClick={() => setSideNavOpen(false)}
      />

      <aside className={`feedme-sidenav-drawer ${sideNavOpen ? "open" : ""}`}>
        {/* Drawer Header */}
        <div className="sidenav-header">
          <div className="sidenav-brand" onClick={() => { setActiveTab("explore"); setSideNavOpen(false); }}>
            <img src="/favicon.svg" alt="FoodHub" className="sidenav-logo" />
            <span>Food<strong>Hub</strong></span>
          </div>
          <button
            type="button"
            className="sidenav-close-btn"
            onClick={() => setSideNavOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* User Profile Card */}
        <div className="sidenav-user-card">
          <div className="sidenav-user-avatar">
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "👤"}
          </div>
          <div className="sidenav-user-meta">
            {currentUser ? (
              <>
                <strong>{currentUser.name || "Customer"}</strong>
                <small>{currentUser.email}</small>
                <span className="sidenav-vip-pill">👑 {currentUser.role?.toUpperCase() || "VIP MEMBER"}</span>
              </>
            ) : (
              <>
                <strong>Welcome to FoodHub!</strong>
                <small>Log in to access orders & rewards</small>
                <button
                  type="button"
                  className="btn-sidenav-login"
                  onClick={() => { setSideNavOpen(false); navigate("/login"); }}
                >
                  Sign In / Register →
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick Wallet & Points */}
        <div className="sidenav-wallet-box">
          <div className="wallet-chip" onClick={() => { setActiveTab("rewards"); setSideNavOpen(false); }}>
            <span className="chip-label">💰 FoodHub Wallet</span>
            <strong>₹250.00</strong>
          </div>
          <div className="wallet-chip" onClick={() => { setActiveTab("rewards"); setSideNavOpen(false); }}>
            <span className="chip-label">🎁 Rewards</span>
            <strong>{loyaltyPoints} pts</strong>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="sidenav-content-scroll">
          <div className="sidenav-section">
            <span className="sidenav-section-title">Discover & Order</span>
            <button
              type="button"
              className={`sidenav-link ${activeTab === "explore" ? "active" : ""}`}
              onClick={() => { setActiveTab("explore"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">🍽️</span>
              <span className="nav-text">Explore Dishes & Menu</span>
            </button>
            <button
              type="button"
              className={`sidenav-link ${activeTab === "restaurants" ? "active" : ""}`}
              onClick={() => { setActiveTab("restaurants"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">🏪</span>
              <span className="nav-text">Restaurants & Kitchens</span>
              <span className="nav-count-badge">{restaurants.length}</span>
            </button>
            <button
              type="button"
              className="sidenav-link"
              onClick={() => { setShowLocationModal(true); setSideNavOpen(false); }}
            >
              <span className="nav-icon">📍</span>
              <span className="nav-text">Change Location</span>
            </button>
          </div>

          <div className="sidenav-section">
            <span className="sidenav-section-title">My Orders & Activity</span>
            <button
              type="button"
              className={`sidenav-link ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => { setActiveTab("orders"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">🛵</span>
              <span className="nav-text">Track Live Orders</span>
              {activeOrdersCount > 0 ? (
                <span className="nav-count-badge live-pulse">
                  <span className="live-dot-green" />
                  {activeOrdersCount} Live
                </span>
              ) : (
                userOrders.length > 0 && <span className="nav-count-badge">{userOrders.length}</span>
              )}
            </button>
            <button
              type="button"
              className="sidenav-link sidenav-gps-pill"
              onClick={() => { navigate("/tracking"); setSideNavOpen(false); }}
              title="Launch Fullscreen Interactive Satellite GPS Radar"
            >
              <span className="nav-icon">🗺️</span>
              <span className="nav-text">Fullscreen GPS Radar</span>
              <span className="nav-gps-tag">LIVE</span>
            </button>
            <button
              type="button"
              className="sidenav-link"
              onClick={() => { navigate("/cart"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">🛒</span>
              <span className="nav-text">Shopping Cart</span>
              {cartCount > 0 && <span className="nav-count-badge highlight">{cartCount}</span>}
            </button>
            <button
              type="button"
              className={`sidenav-link ${activeTab === "rewards" ? "active" : ""}`}
              onClick={() => { setActiveTab("rewards"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">🏆</span>
              <span className="nav-text">VIP Loyalty Rewards</span>
            </button>
            <button
              type="button"
              className={`sidenav-link ${activeTab === "reviews" ? "active" : ""}`}
              onClick={() => { setActiveTab("reviews"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">⭐</span>
              <span className="nav-text">Community Reviews</span>
            </button>
            <button
              type="button"
              className={`sidenav-link ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => { setActiveTab("profile"); setSideNavOpen(false); }}
            >
              <span className="nav-icon">⚙️</span>
              <span className="nav-text">Profile & Dietary Settings</span>
            </button>
          </div>

          <div className="sidenav-section">
            <span className="sidenav-section-title">Enterprise Portals</span>
            <button
              type="button"
              className="sidenav-link portal-link"
              onClick={() => navigate("/restaurant")}
            >
              <span className="nav-icon">🍳</span>
              <span className="nav-text">Restaurant Partner Hub</span>
            </button>
            <button
              type="button"
              className="sidenav-link portal-link"
              onClick={() => navigate("/delivery")}
            >
              <span className="nav-icon">🛵</span>
              <span className="nav-text">Delivery Partner App</span>
            </button>
            <button
              type="button"
              className="sidenav-link portal-link"
              onClick={() => navigate("/admin")}
            >
              <span className="nav-icon">🛡️</span>
              <span className="nav-text">Super Admin Control</span>
            </button>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="sidenav-footer">
          {currentUser ? (
            <button
              type="button"
              className="btn-sidenav-logout"
              onClick={handleLogout}
            >
              🚪 Sign Out ({currentUser.name?.split(" ")[0]})
            </button>
          ) : (
            <button
              type="button"
              className="btn-sidenav-login-footer"
              onClick={() => { setSideNavOpen(false); navigate("/login"); }}
            >
              🔑 Sign In to FoodHub
            </button>
          )}
          <small className="sidenav-version">FoodHub Enterprise Platform • v2.4</small>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* FLOATING EXACT NAVBAR (FoodHub Pill Navbar) */}
      {/* ======================================================== */}
      <header className="exact-navbar-wrapper">
        <nav className="exact-navbar">
          {/* LEFT: LOGO WITH CHEF HAT */}
          <div className="exact-nav-left">
            {/* Hamburger Side Nav Toggle */}
            <button
              type="button"
              className="exact-hamburger-btn"
              onClick={() => setSideNavOpen(true)}
              aria-label="Open side menu"
              title="Open Menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            <div className="exact-logo-brand" onClick={() => { setActiveTab("explore"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              <span className="exact-chef-hat-icon">
                <svg viewBox="0 0 40 40" className="svg-chef-hat">
                  <path d="M12 18C10 18 8 20 8 22C8 24.2 9.8 26 12 26V28C12 30 14 31 16 31H24C26 31 28 30 28 28V26C30.2 26 32 24.2 32 22C32 20 30 18 28 18C28 15 25 12 20 12C15 12 12 15 12 18Z" stroke="#ff5e00" strokeWidth="2.5" fill="#fff5eb" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M14 26H26" stroke="#ff5e00" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M16 31V34M24 31V34" stroke="#ff5e00" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="exact-brand-text">
                <span className="exact-brand-food">Food</span>
                <span className="exact-brand-hub">Hub</span>
              </span>
            </div>
          </div>

          {/* CENTER: NAV LINKS */}
          <ul className="exact-nav-menu">
            <li
              className={`exact-nav-link ${activeTab === "explore" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("explore");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <span className="exact-link-icon">🏠</span>
              <span>Home</span>
            </li>
            <li
              className={`exact-nav-link ${activeTab === "restaurants" ? "active" : ""}`}
              onClick={() => setActiveTab("restaurants")}
            >
              <span className="exact-link-icon">🍴</span>
              <span>Restaurants</span>
            </li>
            <li
              className="exact-nav-link"
              onClick={() => {
                if (activeTab !== "explore") {
                  setActiveTab("explore");
                }
                setTimeout(() => {
                  const el = document.getElementById("feedme-content-start");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }, 80);
              }}
            >
              <span className="exact-link-icon">🗂️</span>
              <span>Categories</span>
            </li>
            <li
              className={`exact-nav-link ${activeTab === "rewards" ? "active" : ""}`}
              onClick={() => setActiveTab("rewards")}
            >
              <span className="exact-link-icon">🏷️</span>
              <span>Offers</span>
            </li>
            <li
              className="exact-nav-link"
              onClick={() => navigate("/about")}
            >
              <span className="exact-link-icon">👥</span>
              <span>About</span>
            </li>
            <li
              className="exact-nav-link"
              onClick={() => navigate("/contact")}
            >
              <span className="exact-link-icon">✉️</span>
              <span>Contact</span>
            </li>
          </ul>

          {/* RIGHT: CART, AVATAR, SIGN IN BUTTON */}
          <div className="exact-nav-actions">
            <button
              type="button"
              className="exact-nav-cart"
              onClick={() => navigate("/cart")}
              title="Shopping Cart"
            >
              <span className="cart-icon-emoji">🛒</span>
              {cartCount > 0 && <span className="exact-cart-count">{cartCount}</span>}
            </button>

            <div
              className="exact-nav-avatar"
              onClick={() => navigate(currentUser ? "/profile" : "/login")}
              title={currentUser?.email || "User Profile"}
            >
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "👤"}
            </div>

            <button
              type="button"
              className="exact-btn-account"
              onClick={() => navigate(currentUser ? "/profile" : "/login")}
            >
              <span>{currentUser ? currentUser.name.split(" ")[0] : "Sign In / Account"}</span>
              <span className="btn-down-arrow">▾</span>
            </button>
          </div>
        </nav>
      </header>

      {/* ======================================================== */}
      {/* MAIN TAB 1: EXPLORE FOOD (FeedME Discovery) */}
      {/* ======================================================== */}
      {activeTab === "explore" && (
        <div className="feedme-explore-container">
          {/* ======================================================== */}
          {/* HERO SECTION — EXACT REPLICA DESIGN */}
          {/* ======================================================== */}
          <section className="exact-hero-section">
            {/* Background Steaming Food Visual & Ambient Live Video (No Ghost Image - Continuous 4-Video Loop) */}
            <div className="exact-hero-bg-container">
              <video
                ref={heroVideoRef}
                key={HERO_VIDEOS[heroVideoIndex].src}
                src={HERO_VIDEOS[heroVideoIndex].src}
                className="exact-hero-ambient-video"
                autoPlay
                muted={isHeroMuted}
                playsInline
                onTimeUpdate={handleHeroTimeUpdate}
                onEnded={handleHeroVideoEnd}
              />
              <div className="exact-hero-left-wash" />
            </div>
  {/* Main Interactive Hero Content */}
            <div className="exact-hero-main-content">
              {/* LEFT COLUMN: HEADLINE, SEARCH, CHIPS & BUTTONS */}
              <div className="exact-hero-left-col">
                {/* Tag Pill: Delicious Food, Delivered */}
                <div className="exact-hero-tag-row">
                  <div className="exact-tag-pill">
                    <span className="tag-fork-icon">🍴</span>
                    <span className="tag-pill-text">Delicious Food, Delivered</span>
                  </div>
                  <div className="exact-tag-decorative-line" />
                </div>

                {/* Big Headline */}
                <h1 className="exact-hero-headline">
                  Order Your Favourite
                  <br />
                  <span className="exact-script-accent">
                    {selectedHeroCategory}
                    <span className="exact-sparkle-strokes">
                      <span></span>
                      <span></span>
                      <span></span>
                    </span>
                  </span>{" "}
                  <span className="exact-headline-online">Online</span>
                </h1>

                {/* Subtitle */}
                <p className="exact-hero-subtitle">
                  Authentic taste. Freshly prepared. Delivered to your door.
                </p>

                {/* Integrated Search Bar with Orange Button */}
                <form
                  className="exact-search-container"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const el = document.getElementById("feedme-content-start");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="exact-search-mag-icon">🔍</span>
                  <input
                    type="text"
                    placeholder="Search for restaurants, cuisines or dishes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" className="exact-search-submit-btn">
                    <span>Search</span>
                    <span className="search-arrow-symbol">→</span>
                  </button>
                </form>

                {/* Category Filter Chips */}
                <div className="exact-chips-row">
                  {HERO_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`exact-chip-btn ${selectedHeroCategory.toLowerCase() === cat.name.toLowerCase() ? "active" : ""}`}
                      onClick={() => {
                        setSelectedHeroCategory(cat.name);
                        setActiveCategory(cat.name === "Biryani" ? "Biryani" : cat.name);
                        if (cat.id === "biryani") setHeroVideoIndex(0);
                        else if (cat.id === "south-indian") setHeroVideoIndex(1);
                        else if (cat.id === "burger") setHeroVideoIndex(2);
                        else if (cat.id === "chinese" || cat.id === "pizza") setHeroVideoIndex(3);
                      }}
                    >
                      <span className="chip-emoji">{cat.icon}</span>
                      <span className="chip-label">{cat.name}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="exact-chip-btn more-btn"
                    onClick={() => {
                      const el = document.getElementById("feedme-content-start");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <span>More</span>
                    <span className="chip-more-arrow">▾</span>
                  </button>
                </div>

                {/* CTA Action Row */}
                <div className="exact-cta-row">
                  <button
                    type="button"
                    className="exact-btn-explore-menu"
                    onClick={() => {
                      const el = document.getElementById("feedme-content-start");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <span>Explore Menu</span>
                    <span className="cta-arrow-right">→</span>
                  </button>

                  <button
                    type="button"
                    className="exact-btn-watch-video"
                    onClick={() => setShowTheaterModal(true)}
                  >
                    <span className="exact-play-circle">
                      <span className="play-triangle-icon">▶</span>
                    </span>
                    <span className="watch-video-text">Watch Video</span>
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: FLOATING SUNBURST BADGE & SIZZLE PILL */}
              <div className="exact-hero-right-col">
                <div className="exact-sunburst-discount-badge">
                  <span className="badge-crown">👑</span>
                  <span className="badge-upto">Up to</span>
                  <strong className="badge-percent">50%</strong>
                  <span className="badge-off">+ OFF</span>
                </div>

                {/* Floating Steaming Hot Pill */}
                <div className="exact-hero-sizzle-pill">
                  <span className="exact-sizzle-icon">🔥</span>
                  <div className="exact-sizzle-text">
                    <strong>Steaming Hot</strong>
                    <small>Fresh In Handi</small>
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM ROW: FLOATING FEATURE RIBBON & SCROLL DOWN CUE */}
            <div className="exact-bottom-row">
              {/* 4-Item Features Pill */}
              <div className="exact-features-pill-ribbon">
                <div className="exact-feature-item">
                  <span className="exact-feature-icon">🛵</span>
                  <div className="exact-feature-copy">
                    <strong>Fast Delivery</strong>
                    <small>30 mins or less</small>
                  </div>
                </div>

                <div className="exact-feature-divider" />

                <div className="exact-feature-item">
                  <span className="exact-feature-icon">🛡️</span>
                  <div className="exact-feature-copy">
                    <strong>Secure Payment</strong>
                    <small>100% Safe & Secure</small>
                  </div>
                </div>

                <div className="exact-feature-divider" />

                <div className="exact-feature-item">
                  <span className="exact-feature-icon">⭐</span>
                  <div className="exact-feature-copy">
                    <strong>Top Rated</strong>
                    <small>4.8/5 from Customers</small>
                  </div>
                </div>

                <div className="exact-feature-divider" />

                <div className="exact-feature-item">
                  <span className="exact-feature-icon">🎧</span>
                  <div className="exact-feature-copy">
                    <strong>24/7 Support</strong>
                    <small>Always here for you</small>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Categories Horizontal Carousel */}
          <div id="feedme-content-start" className="categories-slider-wrap">
            <div className="section-title-row">
              <div>
                <h3>What's on your mind?</h3>
                <small>Click to filter or explore dedicated category pages</small>
              </div>
              <button
                type="button"
                className="btn-open-category-page"
                onClick={() => navigate(`/category/${encodeURIComponent(activeCategory === "ALL" ? "All" : activeCategory)}`)}
                title="Open dedicated category page"
              >
                <span>Browse {activeCategory === "ALL" ? "All Categories" : `${activeCategory}`} Page</span>
                <span className="cat-page-arrow">→</span>
              </button>
            </div>
            <div className="categories-slider">
              <div
                className={`cat-bubble ${activeCategory === "ALL" ? "active" : ""}`}
                onClick={() => setActiveCategory("ALL")}
                title="Show all dishes"
              >
                <div className="cat-icon-box">🌟</div>
                <span>All Cuisines</span>
              </div>
              {categories.map((c) => (
                <div
                  key={c.id}
                  className={`cat-bubble ${activeCategory === c.name ? "active" : ""}`}
                  onClick={() => setActiveCategory(c.name)}
                  onDoubleClick={() => navigate(`/category/${encodeURIComponent(c.name)}`)}
                  title={`Click to filter, double click to view ${c.name} page`}
                >
                  <div className="cat-icon-box">
                    {c.icon || (
                      c.name.includes("Salad") ? "🥗" :
                      c.name.includes("Roll") ? "🌯" :
                      c.name.includes("Desert") ? "🍨" :
                      c.name.includes("Sandwich") ? "🥪" :
                      c.name.includes("Cake") ? "🍰" :
                      c.name.includes("Pasta") ? "🍝" :
                      c.name.includes("Noodle") ? "🍜" :
                      c.name.includes("Biryani") ? "🍗" :
                      c.name.includes("Burger") ? "🍔" :
                      c.name.includes("South") ? "🍛" : "🍲"
                    )}
                  </div>
                  <span>{c.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Food Grid */}
          <div className="food-grid-section">
            <div className="section-title-row">
              <h3>Popular Dishes Near You ({filteredItems.length})</h3>
              <span className="live-filter-tag">⚡ Fast Delivery in 25 mins</span>
            </div>

            <div className="feedme-food-grid">
              {filteredItems.map((f) => (
                <div key={f.id} className="feedme-dish-card">
                  <div className="dish-img-box" onClick={() => handleOpenFoodModal(f)}>
                    <img
                      src={resolveFoodImage(f.image, f.id)}
                      alt={f.name}
                      className="dish-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        const fallbackNum = ((Number(f.id || 1) - 1) % 32) + 1;
                        e.currentTarget.src = `/images/foods/food_${fallbackNum}.png`;
                      }}
                    />
                    <span className="dish-badge-spice">{f.spice_level}</span>
                    <span className="dish-badge-type">{f.food_type}</span>
                  </div>

                  <div className="dish-body">
                    <div className="dish-header-row">
                      <h4>{f.name}</h4>
                      <strong className="dish-price">₹{f.price}</strong>
                    </div>
                    <p className="dish-desc">{f.description || "Freshly cooked with gourmet ingredients."}</p>

                    <div className="dish-footer-row">
                      <span className="dish-calories">🔥 {f.calories} cal</span>
                      {Number(cartItems[String(f.id)] || 0) > 0 ? (
                        <div className="dish-qty-counter" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="btn-qty-mini"
                            onClick={() => removeFromCart(f.id)}
                            title="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="qty-count-val">{cartItems[String(f.id)]}</span>
                          <button
                            type="button"
                            className="btn-qty-mini"
                            onClick={() => addToCart(f.id)}
                            title="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-add-dish"
                          onClick={() => addToCart(f.id)}
                        >
                          + Add
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MAIN TAB 2: LUXURY RESTAURANTS DISCOVERY */}
      {/* ======================================================== */}
      {activeTab === "restaurants" && (
        <div className="feedme-restaurants-tab luxury-view">
          {/* TOP DISCOVERY HERO BANNER */}
          <div className="restaurants-discovery-hero">
            <div className="hero-content">
              <div className="hero-top-badges">
                <span className="hero-gold-pill">
                  <Award size={14} /> 5-Star Hygiene Certified
                </span>
                <span className="hero-live-location">
                  <MapPin size={13} /> {currentLocation}
                </span>
              </div>
              <h1 className="hero-title">
                Finest Gourmet Outlets & Cloud Kitchens
              </h1>
              <p className="hero-subtitle">
                Explore hand-crafted culinary destinations across Chennai & Bengaluru with 25-minute flash delivery guarantee.
              </p>
              <div className="hero-trust-row">
                <div className="trust-pill">
                  <Zap size={14} className="text-orange" />
                  <span>25-Min Delivery Guarantee</span>
                </div>
                <div className="trust-pill">
                  <ShieldCheck size={14} className="text-green" />
                  <span>100% Contactless & Sealed</span>
                </div>
                <div className="trust-pill">
                  <Sparkles size={14} className="text-gold" />
                  <span>4.8+ Top Rated Outlets</span>
                </div>
              </div>
            </div>
          </div>

          {/* SEARCH, CUISINE & QUICK FILTER BAR */}
          <div className="restaurants-filter-sort-bar">
            {/* Live Search Bar */}
            <div className="restaurants-search-box">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search restaurants, dishes, or cuisines (e.g. Biryani, Milano, Ramen)..."
                value={restSearchQuery}
                onChange={(e) => setRestSearchQuery(e.target.value)}
              />
              {restSearchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setRestSearchQuery("")}
                  title="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Cuisine Category Carousel */}
            <div className="cuisine-categories-carousel">
              {[
                { id: "ALL", label: "All Cuisines", icon: "🍽️" },
                { id: "biryani", label: "Biryani & Mughlai", icon: "🍗" },
                { id: "italian", label: "Italian & Pizzas", icon: "🍕" },
                { id: "healthy", label: "Healthy & Organic", icon: "🥗" },
                { id: "asian", label: "Asian & Ramen", icon: "🍜" },
                { id: "south_indian", label: "South Indian", icon: "🍛" },
                { id: "desserts", label: "Bakery & Desserts", icon: "🧁" },
                { id: "burgers", label: "Burgers & Shakes", icon: "🍔" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`cuisine-bubble-btn ${restCuisineFilter === c.id ? "active" : ""}`}
                  onClick={() => setRestCuisineFilter(c.id)}
                >
                  <span className="bubble-icon">{c.icon}</span>
                  <span className="bubble-text">{c.label}</span>
                </button>
              ))}
            </div>

            {/* Quick Toggle Pills & Sort Dropdown */}
            <div className="filter-sort-subrow">
              <div className="quick-filter-pills">
                <button
                  type="button"
                  className={`filter-pill-btn ${restPureVegFilter ? "active" : ""}`}
                  onClick={() => setRestPureVegFilter(!restPureVegFilter)}
                >
                  <span className="filter-dot veg" />
                  <span>Pure Veg</span>
                </button>

                <button
                  type="button"
                  className={`filter-pill-btn ${restFastDeliveryFilter ? "active" : ""}`}
                  onClick={() => setRestFastDeliveryFilter(!restFastDeliveryFilter)}
                >
                  <Zap size={13} />
                  <span>Under 25 mins</span>
                </button>

                <button
                  type="button"
                  className={`filter-pill-btn ${restTopRatedFilter ? "active" : ""}`}
                  onClick={() => setRestTopRatedFilter(!restTopRatedFilter)}
                >
                  <Star size={13} className="fill-gold" />
                  <span>Rating 4.8+</span>
                </button>

                {(restSearchQuery || restCuisineFilter !== "ALL" || restPureVegFilter || restFastDeliveryFilter || restTopRatedFilter) && (
                  <button
                    type="button"
                    className="filter-reset-link"
                    onClick={() => {
                      setRestSearchQuery("");
                      setRestCuisineFilter("ALL");
                      setRestPureVegFilter(false);
                      setRestFastDeliveryFilter(false);
                      setRestTopRatedFilter(false);
                      setRestSortBy("rating");
                    }}
                  >
                    Reset Filters
                  </button>
                )}
              </div>

              {/* Sort By Dropdown */}
              <div className="sort-dropdown-container">
                <SlidersHorizontal size={14} className="sort-icon" />
                <label htmlFor="customer-rest-sort">Sort:</label>
                <select
                  id="customer-rest-sort"
                  value={restSortBy}
                  onChange={(e) => setRestSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="rating">Top Rated First</option>
                  <option value="fastest">Fastest Delivery</option>
                  <option value="cost_low">Cost: Low to High</option>
                  <option value="cost_high">Cost: High to Low</option>
                </select>
              </div>
            </div>

            {/* Results Count Summary */}
            <div className="results-count-bar">
              <span>
                Showing <strong>{customerFilteredRestaurants.length}</strong> top verified {customerFilteredRestaurants.length === 1 ? "restaurant" : "restaurants"}
              </span>
            </div>
          </div>

          {/* RESTAURANTS GRID */}
          {customerFilteredRestaurants.length === 0 ? (
            <div className="no-restaurants-card">
              <div className="empty-icon-circle">🔍</div>
              <h3>No restaurants matched your filters</h3>
              <p>Try clearing some filters or searching for another dish or cuisine.</p>
              <button
                type="button"
                className="btn-clear-all"
                onClick={() => {
                  setRestSearchQuery("");
                  setRestCuisineFilter("ALL");
                  setRestPureVegFilter(false);
                  setRestFastDeliveryFilter(false);
                  setRestTopRatedFilter(false);
                }}
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="customer-restaurants-grid">
              {customerFilteredRestaurants.map((r) => {
                const isFav = favRestIds.includes(r.id);
                return (
                  <div
                    key={r.id}
                    className="customer-restaurant-card"
                    onClick={() => setSelectedRestaurant(r)}
                  >
                    {/* CARD TOP BANNER WITH BADGES */}
                    <div className="card-banner-wrapper">
                      <img
                        src={r.banner_image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"}
                        alt={r.name}
                        className="card-banner-img"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80";
                        }}
                      />
                      <div className="banner-overlay-gradient" />

                      {/* Top Badges */}
                      <div className="banner-top-badges">
                        <span className="speed-eta-pill">
                          <Zap size={11} /> {r.avg_delivery_time || 25} mins
                        </span>
                        {r.tag && <span className="custom-tag-pill">{r.tag}</span>}
                      </div>

                      {/* Favorite Button */}
                      <button
                        type="button"
                        className={`btn-fav-heart ${isFav ? "favorited" : ""}`}
                        onClick={(e) => toggleFavoriteRestaurant(r.id, e)}
                        title={isFav ? "Remove from Favorites" : "Save to Favorites"}
                      >
                        <Heart size={16} fill={isFav ? "#FF6500" : "none"} color={isFav ? "#FF6500" : "#ffffff"} />
                      </button>

                      {/* Offer Ribbon */}
                      {r.offer && (
                        <div className="banner-offer-ribbon">
                          <Tag size={12} />
                          <span>{r.offer}</span>
                        </div>
                      )}
                    </div>

                    {/* CARD BODY CONTENT */}
                    <div className="card-body-content">
                      <div className="merchant-head-row">
                        <div className="title-block">
                          <h3 className="restaurant-title">{r.name}</h3>
                          <div className="hygiene-badge">
                            <ShieldCheck size={12} className="shield-icon" />
                            <span>FSSAI Certified</span>
                          </div>
                        </div>
                        <div className="rating-pill">
                          <Star size={12} className="star-icon" />
                          <strong>{r.rating}</strong>
                          {r.reviewCount && <small>({r.reviewCount})</small>}
                        </div>
                      </div>

                      <p className="restaurant-cuisine-text">{r.cuisine}</p>

                      <div className="restaurant-meta-pills">
                        <span className="meta-loc">
                          <MapPin size={12} /> {r.address || "Chennai, Tamil Nadu"}
                        </span>
                        <span className="meta-dot">•</span>
                        <span className="meta-cost">₹{r.costForTwo || 350} for two</span>
                      </div>

                      {/* SIGNATURE DISHES DRAWER */}
                      {r.signatureDishes && r.signatureDishes.length > 0 && (
                        <div className="card-signature-dishes">
                          <div className="signature-header">
                            <Utensils size={12} />
                            <span>Popular Signatures</span>
                          </div>
                          <div className="dishes-list">
                            {r.signatureDishes.slice(0, 3).map((dish) => (
                              <div key={dish.id} className="dish-chip-item">
                                <span className={`dish-veg-indicator ${dish.isVeg ? "veg" : "non-veg"}`} />
                                <span className="dish-name" title={dish.desc || dish.name}>{dish.name}</span>
                                <span className="dish-price">₹{dish.price}</span>
                                <button
                                  type="button"
                                  className="btn-quick-add"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    addToCart(dish.id);
                                  }}
                                  title={`Add ${dish.name} to basket`}
                                >
                                  + Add
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CARD FOOTER ACTION */}
                      <div className="card-action-footer">
                        <div className="min-order-tag">
                          <span>Min Order: <strong>₹{r.min_order || 149}</strong></span>
                        </div>
                        <button
                          type="button"
                          className="btn-explore-menu"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRestaurant(r);
                          }}
                        >
                          <span>View Menu</span>
                          <span className="btn-arrow">→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* BOTTOM RESTAURANT TRUST STRIP */}
          <div className="restaurants-trust-strip">
            <div className="strip-item">
              <div className="strip-icon-box">⚡</div>
              <div>
                <strong>25-Min Flash Delivery</strong>
                <p>Hot, freshly cooked meals delivered in thermal bags</p>
              </div>
            </div>
            <div className="strip-item">
              <div className="strip-icon-box">🛡️</div>
              <div>
                <strong>100% Sealed Packaging</strong>
                <p>Tamper-proof safety seals on every order container</p>
              </div>
            </div>
            <div className="strip-item">
              <div className="strip-icon-box">👑</div>
              <div>
                <strong>FSSAI 5-Star Audited</strong>
                <p>Strict kitchen hygiene and temperature standards</p>
              </div>
            </div>
            <div className="strip-item">
              <div className="strip-icon-box">💬</div>
              <div>
                <strong>Instant Live Tracking</strong>
                <p>Real-time rider GPS tracking & 24/7 live support</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MAIN TAB 3: OFFERS, VOUCHERS & REWARDS                   */}
      {/* ======================================================== */}
      {activeTab === "rewards" && (
        <div className="feedme-restaurants-tab luxury-view offers-tab-content">
          {/* FLOATING TOAST ALERT */}
          {offerToast && (
            <div className="offers-toast-banner">
              <Sparkles size={16} className="toast-sparkle" />
              <span>{offerToast}</span>
            </div>
          )}

          {/* LUXURY OFFERS HERO HEADER */}
          <div className="offers-hero-banner in-tab-hero">
            <div className="hero-text-content">
              <div className="hero-badge-tag">
                <Zap size={14} className="bolt-icon" />
                <span>Verified FoodHub Deals &amp; Vouchers</span>
              </div>
              <h1 className="hero-main-title">
                Savor More, Spend Less: <span className="highlight-gradient">Exclusive FoodHub Offers</span>
              </h1>
              <p className="hero-description">
                Apply hand-curated promo codes, unlock bank partner cashbacks, and redeem VIP points. Guaranteed valid on all 150+ gourmet kitchens.
              </p>

              <div className="hero-metrics-ribbon">
                <div className="metric-pill">
                  <Percent size={13} className="text-orange" />
                  <span>Up to 50% OFF</span>
                </div>
                <div className="metric-pill">
                  <CreditCard size={13} className="text-blue" />
                  <span>Bank &amp; UPI Cashback</span>
                </div>
                <div className="metric-pill">
                  <ShieldCheck size={13} className="text-green" />
                  <span>100% Guaranteed Valid</span>
                </div>
              </div>
            </div>

            <div className="hero-voucher-stamp-card">
              <div className="stamp-circle">
                <Gift size={28} />
              </div>
              <div className="stamp-details">
                <strong>VIP Privilege Pass</strong>
                <small>Extra 10% cashback on all orders</small>
              </div>
              <button
                type="button"
                className="btn-stamp-action"
                onClick={() => copyOfferCode("WELCOME50")}
              >
                Use Top Code: WELCOME50
              </button>
              <button
                type="button"
                className="btn-open-fullscreen-offers"
                onClick={() => navigate("/offers")}
              >
                <span>Open Dedicated Offers Page</span>
                <ExternalLink size={12} />
              </button>
            </div>
          </div>

          {/* FILTER TABS */}
          <div className="offers-filter-bar">
            <div className="filter-tabs-row">
              {[
                { id: "all", label: "All Offers", icon: "🏷️", count: FEEDME_COUPONS.length },
                { id: "percent", label: "Percentage OFF", icon: "⚡", count: 2 },
                { id: "flat", label: "Flat Discounts", icon: "💰", count: 3 },
                { id: "bank", label: "Bank & UPI Cashback", icon: "💳", count: 2 },
                { id: "bogo", label: "BOGO & Freebies", icon: "🍕", count: 1 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`offer-tab-btn ${offerCategory === tab.id ? "active" : ""}`}
                  onClick={() => setOfferCategory(tab.id)}
                >
                  <span className="tab-icon">{tab.icon}</span>
                  <span className="tab-label">{tab.label}</span>
                  <span className="tab-count">{tab.count}</span>
                </button>
              ))}
            </div>

            <div className="filter-summary-row">
              <span>
                Showing <strong>{filteredTabCoupons.length}</strong> verified offers ready to apply
              </span>
              {appliedOfferCode && (
                <span className="active-applied-badge">
                  ✓ Currently Active: <strong>{appliedOfferCode}</strong>
                </span>
              )}
            </div>
          </div>

          {/* COUPONS TICKETS GRID */}
          <div className="coupons-ticket-grid">
            {filteredTabCoupons.map((coupon) => {
              const isCopied = copiedOfferCode === coupon.code;
              const isApplied = appliedOfferCode === coupon.code;
              const isTermsExpanded = expandedOfferTermsId === coupon.id;

              return (
                <div key={coupon.id} className={`coupon-ticket-card badge-${coupon.badgeColor}`}>
                  {/* TICKET LEFT STUB */}
                  <div className="ticket-stub-col">
                    <div className="stub-badge-label">{coupon.badge}</div>
                    <div className="stub-discount-title">{coupon.title}</div>
                    <div className="stub-expiry">
                      <Clock size={11} />
                      <span>{coupon.validUntil}</span>
                    </div>
                  </div>

                  {/* PERFORATION NOTCHES */}
                  <div className="ticket-perforation-divider">
                    <div className="notch top" />
                    <div className="notch-line" />
                    <div className="notch bottom" />
                  </div>

                  {/* TICKET RIGHT BODY */}
                  <div className="ticket-body-col">
                    <div className="body-header-row">
                      <div>
                        <h3 className="coupon-subtitle">{coupon.subtitle}</h3>
                        <p className="coupon-description">{coupon.description}</p>
                      </div>
                    </div>

                    <div className="coupon-code-interaction-box">
                      <div className="code-pill">
                        <Tag size={13} className="tag-icon" />
                        <code>{coupon.code}</code>
                        <button
                          type="button"
                          className="btn-copy-code"
                          onClick={(e) => copyOfferCode(coupon.code, e)}
                          title="Copy promo code"
                        >
                          {isCopied ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                          <span>{isCopied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        className={`btn-apply-coupon ${isApplied ? "applied" : ""}`}
                        onClick={(e) => applyOfferCoupon(coupon, e)}
                      >
                        {isApplied ? (
                          <>
                            <Check size={14} /> <span>Applied</span>
                          </>
                        ) : (
                          <>
                            <span>Apply</span> <ArrowRight size={13} />
                          </>
                        )}
                      </button>
                    </div>

                    <div className="ticket-footer-row">
                      <span className="min-order-note">
                        Min order: <strong>₹{coupon.minOrder}</strong>
                      </span>

                      <button
                        type="button"
                        className="btn-toggle-terms"
                        onClick={() => setExpandedOfferTermsId(isTermsExpanded ? null : coupon.id)}
                      >
                        <Info size={12} />
                        <span>{isTermsExpanded ? "Hide T&C" : "View T&C"}</span>
                        <ChevronDown size={11} className={`chevron-terms ${isTermsExpanded ? "open" : ""}`} />
                      </button>
                    </div>

                    {isTermsExpanded && (
                      <div className="ticket-terms-accordion">
                        <p>{coupon.terms}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* VIP LOYALTY & REFERRAL SECTION */}
          <div className="offers-vip-referral-grid">
            {/* VIP POINTS CARD */}
            <div className="vip-points-luxury-card">
              <div className="vip-card-header">
                <span className="vip-crown">👑</span>
                <div>
                  <h3>FoodHub VIP Club</h3>
                  <small>Tier 1 Platinum Member</small>
                </div>
              </div>
              <div className="vip-balance-row">
                <div className="points-number">{loyaltyPoints}</div>
                <div className="points-meta">
                  <strong>Reward Points</strong>
                  <span>Worth ₹{(loyaltyPoints / 10).toFixed(2)} in cashback</span>
                </div>
              </div>
              <p className="vip-explainer">
                Earn 5 points for every ₹100 spent. Convert points into instant bill discounts at checkout.
              </p>
              <button
                type="button"
                className="btn-redeem-vip"
                onClick={() => showOfferToast(`🎁 ₹${(loyaltyPoints / 10).toFixed(0)} cashback token activated for your next order!`)}
              >
                <span>Redeem {loyaltyPoints} pts for ₹{(loyaltyPoints / 10).toFixed(0)} Discount</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* REFERRAL REWARDS CARD */}
            <div className="referral-rewards-card">
              <div className="referral-header">
                <div className="referral-icon-circle">🎁</div>
                <div>
                  <h3>Invite Friends, Eat Together</h3>
                  <p>Share your code and both of you get <strong>₹100 OFF</strong> on orders above ₹299!</p>
                </div>
              </div>

              <div className="referral-share-box">
                <div className="share-code-pill">
                  <code>{referralCode}</code>
                  <button
                    type="button"
                    onClick={() => copyOfferCode(referralCode)}
                    className="btn-copy-ref"
                  >
                    <Copy size={13} /> Copy Code
                  </button>
                </div>

                <div className="share-buttons-row">
                  <button
                    type="button"
                    className="btn-share-social whatsapp"
                    onClick={() => {
                      const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(
                        `Hey! Use my FoodHub invite code ${referralCode} to get flat ₹100 OFF on your first food order: http://localhost:5173`
                      )}`;
                      window.open(url, "_blank");
                    }}
                  >
                    💬 Share on WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn-share-social generic"
                    onClick={() => copyOfferCode(`http://localhost:5173/?ref=${referralCode}`)}
                  >
                    🔗 Copy Invite Link
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* BANK PARTNERS STRIP */}
          <div className="bank-partners-section">
            <div className="bank-partners-header">
              <h3>Banking &amp; Digital Wallet Partners</h3>
              <p>Save more when paying with these trusted institutions</p>
            </div>

            <div className="bank-cards-grid">
              <div className="bank-card-item">
                <div className="bank-logo hdfc">HDFC BANK</div>
                <strong>15% Instant Savings</strong>
                <small>On HDFC Credit Cards • Code HDFC125</small>
              </div>
              <div className="bank-card-item">
                <div className="bank-logo icici">ICICI Bank</div>
                <strong>Flat ₹100 OFF</strong>
                <small>On Netbanking orders above ₹499</small>
              </div>
              <div className="bank-card-item">
                <div className="bank-logo paytm">Paytm UPI</div>
                <strong>Flat ₹75 Cashback</strong>
                <small>Direct wallet refund • Code PAYTMUPI</small>
              </div>
              <div className="bank-card-item">
                <div className="bank-logo cred">CRED pay</div>
                <strong>Up to ₹120 Cashback</strong>
                <small>On CRED UPI transactions</small>
              </div>
            </div>
          </div>

          {/* BOTTOM CTA */}
          <div className="offers-bottom-cta">
            <div>
              <h2>Ready to Order with Your Discount?</h2>
              <p>Pick from 150+ gourmet destinations in Chennai and enjoy 25-minute delivery.</p>
            </div>
            <button
              type="button"
              className="btn-explore-restaurants"
              onClick={() => setActiveTab("restaurants")}
            >
              <span>Browse Restaurants &amp; Order Now</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MAIN TAB 4: ORDERS & LIVE GPS TELEMETRY COMMAND CENTER   */}
      {/* ======================================================== */}
      {activeTab === "orders" && (
        <div className="feedme-orders-container upgraded-view">
          {/* TOP COMMAND HERO HEADER */}
          <div className="orders-command-hero-header">
            <div className="orders-header-titles">
              <div className="telemetry-live-pill">
                <span className="live-pulsing-dot" />
                <span>Live Satellite GPS Telemetry &amp; Dispatch</span>
              </div>
              <h2>My Orders &amp; Live Activity</h2>
              <p>Real-time delivery milestones, interactive GPS telemetry, and authenticated GST tax invoices</p>
            </div>

            <div className="orders-header-actions">
              <button
                type="button"
                className="btn-launch-gps-radar"
                onClick={() => navigate("/tracking")}
                title="Launch Fullscreen Interactive Satellite GPS Radar"
              >
                <span>🗺️ Fullscreen GPS Radar →</span>
              </button>

              <button
                type="button"
                className="btn-refresh-orders-telemetry"
                onClick={refreshOrdersAsync}
                disabled={isRefreshingOrders}
              >
                <RotateCw size={14} className={isRefreshingOrders ? "spin" : ""} />
                <span>{isRefreshingOrders ? "Refreshing..." : "Refresh Status"}</span>
              </button>
            </div>
          </div>

          {/* ACTIVE IN-TRANSIT LIVE ORDER SPOTLIGHT CARD */}
          {primaryLiveOrder && (
            <div className="primary-live-spotlight-card">
              <div className="spotlight-top-strip">
                <div className="spotlight-live-beacon">
                  <span className="spotlight-pulse-dot" />
                  <strong>ACTIVE LIVE ORDER • DISPATCH EN ROUTE</strong>
                </div>
                <div className="spotlight-order-id-badge">
                  <span>Order #{primaryLiveOrder.id}</span>
                  <small>• Paid via {primaryLiveOrder.payment_method || "UPI"}</small>
                </div>
              </div>

              <div className="spotlight-main-grid">
                {/* Left: Restaurant Info & Countdown */}
                <div className="spotlight-eta-col">
                  <div className="spotlight-restaurant-info">
                    <img
                      src={primaryLiveOrder.restaurant_image || "/checkout-thumb-biryani.png"}
                      alt={primaryLiveOrder.restaurant_name}
                      className="spotlight-rest-thumb"
                    />
                    <div>
                      <h3>{primaryLiveOrder.restaurant_name || "FoodHub Kitchen"}</h3>
                      <p>{primaryLiveOrder.restaurant_address || "Indiranagar, Bengaluru"}</p>
                    </div>
                  </div>

                  <div className="spotlight-countdown-box">
                    <Clock size={22} className="text-orange" />
                    <div>
                      <span className="eta-tag-label">ESTIMATED ARRIVAL</span>
                      <strong className="eta-countdown-val">{primaryLiveOrder.estimated_delivery || "15 - 18 mins"}</strong>
                      <small>Expected by {primaryLiveOrder.expected_time || "12:15 PM"}</small>
                    </div>
                  </div>
                </div>

                {/* Right: Rider Profile & Handshake OTP */}
                <div className="spotlight-rider-col">
                  <div className="spotlight-rider-card">
                    <div className="rider-avatar-mini-wrap">
                      <img
                        src={primaryLiveOrder.rider?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"}
                        alt="Rider"
                        className="rider-avatar-mini"
                      />
                      <span className="rider-verified-badge">✓</span>
                    </div>
                    <div className="rider-meta-text">
                      <span className="rider-tag">ASSIGNED DELIVERY PARTNER</span>
                      <strong>{primaryLiveOrder.rider?.name || "Alex Thunder"}</strong>
                      <small>{primaryLiveOrder.rider?.vehicle || "Hero Electric Flash"} • {primaryLiveOrder.rider?.rating || "4.9 ⭐"}</small>
                    </div>
                    <a
                      href={`tel:${primaryLiveOrder.rider?.phone || "+919123456780"}`}
                      className="btn-call-spotlight-rider"
                      title="Call Delivery Partner"
                    >
                      <Phone size={13} />
                      <span>Call</span>
                    </a>
                  </div>

                  {/* Delivery Handshake OTP */}
                  <div className="spotlight-otp-card">
                    <div className="otp-info-col">
                      <span className="otp-lbl">DELIVERY VERIFICATION OTP</span>
                      <p>Provide to rider after checking seal</p>
                    </div>
                    <button
                      type="button"
                      className="otp-number-pill"
                      onClick={(e) => handleCopyOrderOtp(primaryLiveOrder.delivery_otp || "4821", primaryLiveOrder.id, e)}
                      title="Copy OTP to Clipboard"
                    >
                      <code>{primaryLiveOrder.delivery_otp || "4821"}</code>
                      {copiedOtpId === primaryLiveOrder.id ? <Check size={13} className="text-green" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* 5-Stage Milestone Progress Bar */}
              <div className="spotlight-milestone-stepper">
                {[
                  { label: "Order Placed", time: "11:42 AM", done: true },
                  { label: "Kitchen Cooking", time: "11:46 AM", done: true },
                  { label: "Thermal Sealed", time: "11:54 AM", done: true },
                  { label: "Rider En Route", time: primaryLiveOrder.rider?.speed || "26 km/h", active: true },
                  { label: "Handover & Enjoy", time: primaryLiveOrder.expected_time || "12:15 PM", done: false },
                ].map((st, sIdx) => (
                  <div
                    key={sIdx}
                    className={`stepper-step ${st.active ? "active" : st.done ? "done" : "pending"}`}
                  >
                    <div className="step-circle">
                      {st.done && !st.active ? "✓" : st.active ? "🛵" : sIdx + 1}
                    </div>
                    <span className="step-lbl">{st.label}</span>
                    <small className="step-time">{st.time}</small>
                  </div>
                ))}
              </div>

              {/* Quick Actions Footer */}
              <div className="spotlight-footer-actions">
                <button
                  type="button"
                  className="btn-spotlight-track-main"
                  onClick={() => navigate(`/tracking/${primaryLiveOrder.id}`)}
                >
                  <Navigation size={15} />
                  <span>🗺️ Fullscreen Interactive GPS Tracking →</span>
                </button>

                <div className="spotlight-secondary-btns">
                  <button
                    type="button"
                    className="btn-spotlight-sec"
                    onClick={() => handleViewInvoice(primaryLiveOrder.id)}
                  >
                    <FileText size={14} />
                    <span>📄 Tax Invoice</span>
                  </button>
                  <button
                    type="button"
                    className="btn-spotlight-sec"
                    onClick={() => setThermalPrinterOrder(primaryLiveOrder)}
                  >
                    <Printer size={14} />
                    <span>🖨️ Thermal POS Receipt</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* FILTER & SEARCH TOOLBAR */}
          <div className="orders-filter-toolbar">
            <div className="orders-filter-pills">
              <button
                type="button"
                className={`filter-pill ${orderFilterTab === "all" ? "active" : ""}`}
                onClick={() => setOrderFilterTab("all")}
              >
                <span>All Orders</span>
                <span className="filter-pill-badge">{userOrders.length}</span>
              </button>
              <button
                type="button"
                className={`filter-pill ${orderFilterTab === "active" ? "active" : ""}`}
                onClick={() => setOrderFilterTab("active")}
              >
                <span className="pill-live-dot" />
                <span>Active &amp; In-Transit</span>
                <span className="filter-pill-badge">{activeOrdersCount}</span>
              </button>
              <button
                type="button"
                className={`filter-pill ${orderFilterTab === "delivered" ? "active" : ""}`}
                onClick={() => setOrderFilterTab("delivered")}
              >
                <span>Delivered &amp; Past</span>
                <span className="filter-pill-badge">{userOrders.length - activeOrdersCount}</span>
              </button>
            </div>

            <div className="orders-search-input-wrap">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder="Search orders by dish, restaurant, or ID..."
                value={orderSearchText}
                onChange={(e) => setOrderSearchText(e.target.value)}
              />
              {orderSearchText && (
                <button
                  type="button"
                  className="btn-clear-search"
                  onClick={() => setOrderSearchText("")}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* ORDER CARDS STACK */}
          <div className="orders-cards-list upgraded-stack">
            {filteredDisplayOrders.map((ord) => {
              const active = isOrderActive(ord);
              const itemsList = ord.orderItems || ord.items || [];
              const itemCount = itemsList.reduce((sum, it) => sum + Number(it.quantity || it.qty || 1), 0);

              return (
                <div key={ord.id} className={`customer-order-card luxury ${active ? "active-in-transit" : "delivered"}`}>
                  <div className="cust-ord-header">
                    <div className="ord-restaurant-meta">
                      <div className="ord-rest-icon-wrap">
                        <img
                          src={ord.restaurant_image || "/checkout-thumb-biryani.png"}
                          alt={ord.restaurant_name || "Restaurant"}
                          className="ord-rest-thumb"
                        />
                      </div>
                      <div>
                        <div className="ord-id-time-row">
                          <strong>Order #{ord.id}</strong>
                          <span className="cust-ord-date">
                            • {new Date(ord.createdAt || Date.now()).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}{" "}
                            at {new Date(ord.createdAt || Date.now()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <h4 className="ord-restaurant-title">{ord.restaurant_name || "FoodHub Gourmet Kitchen"}</h4>
                        <small className="ord-restaurant-sub">{ord.restaurant_address || "Anna Nagar Corridor, Chennai"}</small>
                      </div>
                    </div>

                    <div className="ord-status-cluster">
                      <span className={`cust-ord-status status-${(ord.status || "").toLowerCase().replace(/\s+/g, "_")}`}>
                        {active && <span className="status-live-beacon" />}
                        {ord.status}
                      </span>
                    </div>
                  </div>

                  <div className="cust-ord-items">
                    {itemsList.map((it, iIdx) => {
                      const qty = Number(it.quantity || it.qty || 1);
                      const name = it.item_name || it.name || "Gourmet Specialty";
                      return (
                        <span key={iIdx} className="ord-it-tag">
                          <strong>{qty}x</strong> {name}
                        </span>
                      );
                    })}
                    <span className="ord-it-count-summary">{itemCount} items</span>
                  </div>

                  <div className="cust-ord-footer">
                    <div className="cust-ord-total">
                      <span className="total-lbl">Total Paid:</span>
                      <strong className="total-num">₹{Number(ord.total_amount || 0).toFixed(2)}</strong>
                      <span className="ord-payment-badge">
                        💳 {ord.payment_method || "UPI Gateway"}
                      </span>
                    </div>

                    <div className="ord-actions-toolbar">
                      <button
                        type="button"
                        className="btn-track-order-live"
                        onClick={() => navigate(`/tracking/${ord.id}`)}
                        title="Open Real-time GPS Satellite Tracking"
                      >
                        <Navigation size={13} />
                        <span>🗺️ GPS Track</span>
                      </button>

                      <button
                        type="button"
                        className="btn-ord-action-pill invoice"
                        onClick={() => handleViewInvoice(ord.id)}
                        title="View Official GST Tax Invoice"
                      >
                        <FileText size={13} />
                        <span>📄 Tax Invoice</span>
                      </button>

                      <button
                        type="button"
                        className="btn-ord-action-pill thermal"
                        onClick={() => setThermalPrinterOrder(ord)}
                        title="Print Realistic Thermal POS Receipt"
                      >
                        <Printer size={13} />
                        <span>🖨️ Thermal Print</span>
                      </button>

                      <button
                        type="button"
                        className="btn-ord-action-pill reorder"
                        onClick={() => handleReorder(ord.id)}
                        title="1-Click Reorder All Dishes"
                      >
                        <RotateCw size={13} />
                        <span>🔁 Reorder</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredDisplayOrders.length === 0 && (
              <div className="empty-orders-state">
                <div className="empty-state-icon">🛵</div>
                <h3>No Orders Found</h3>
                <p>
                  {orderFilterTab === "active"
                    ? "You don't have any orders currently out for delivery."
                    : "No food orders match your current filter selection."}
                </p>
                <button
                  type="button"
                  className="btn-hero-order"
                  onClick={() => {
                    setOrderFilterTab("all");
                    setOrderSearchText("");
                    setActiveTab("explore");
                  }}
                >
                  Explore Trending Dishes &amp; Order Now
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MAIN TAB 5: REVIEWS & FEEDBACK */}
      {/* ======================================================== */}
      {activeTab === "reviews" && (
        <div className="feedme-reviews-container">
          <div className="section-title-row">
            <div>
              <h2>Community Reviews & Food Ratings</h2>
              <p>Verified testimonials from food lovers in your neighborhood</p>
            </div>
          </div>

          {/* Leave a review card */}
          <div className="leave-review-card">
            <h3>Write a Review</h3>
            {reviewSuccess && <div className="review-success-banner">✓ Thank you! Your review has been published.</div>}
            <form onSubmit={handleAddReview}>
              <div className="rating-stars-input">
                <span>Your Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    className={`star-btn ${star <= newRating ? "selected" : ""}`}
                    onClick={() => setNewRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                placeholder="How was the food temperature, packaging, and rider delivery speed?"
                value={newReviewComment}
                onChange={(e) => setNewReviewComment(e.target.value)}
                rows={3}
                required
              />
              <button
                type="submit"
                className="btn-submit-review"
                disabled={isSubmittingReview}
              >
                {isSubmittingReview ? "Publishing Asynchronously..." : "Publish Review"}
              </button>
            </form>
          </div>

          {/* Reviews list */}
          <div className="reviews-cards-grid">
            {reviewsList.map((rev) => (
              <div key={rev.id} className="review-tile">
                <div className="rev-head">
                  <strong>{rev.author_name}</strong>
                  <span className="rev-stars">{"★".repeat(rev.rating)}</span>
                </div>
                <small className="rev-dish">{rev.item_name} • {rev.createdAt}</small>
                <p className="rev-comment">"{rev.comment}"</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MAIN TAB 6: PROFILE & PREFERENCES */}
      {/* ======================================================== */}
      {activeTab === "profile" && (
        <div className="feedme-profile-container">
          <div className="profile-hero-card">
            <div className="profile-avatar">👤</div>
            <div>
              <h2>{currentUser?.name || "Customer"}</h2>
              <p>{currentUser?.email || "customer@foodhub.com"} • {currentUser?.phone || "+91 98765 43210"}</p>
              <span className="badge-member">👑 FoodHub Loyalty: {currentUser?.loyalty_points || loyaltyPoints} pts</span>
            </div>
            <div className="profile-wallet-balance">
              <small>FoodHub Wallet</small>
              <h3>₹{currentUser?.wallet_balance !== undefined ? Number(currentUser.wallet_balance).toFixed(2) : "500.00"}</h3>
            </div>
          </div>

          <div className="profile-settings-grid">
            {/* Dietary preferences */}
            <div className="setting-card">
              <h3>🥗 Dietary Preferences</h3>
              <label className="pref-checkbox-row">
                <input
                  type="checkbox"
                  checked={isPureVeg}
                  onChange={(e) => setIsPureVeg(e.target.checked)}
                />
                <div>
                  <strong>Pure Vegetarian Mode</strong>
                  <p>Only show green-leaf verified veg options</p>
                </div>
              </label>

              <div className="pref-spice-select">
                <label>Preferred Spice Level:</label>
                <select
                  value={spicePreference}
                  onChange={(e) => setSpicePreference(e.target.value)}
                >
                  <option value="MILD">Mild (No chili)</option>
                  <option value="MEDIUM">Medium (Balanced)</option>
                  <option value="HOT">Hot (Traditional Indian)</option>
                </select>
              </div>
            </div>

            {/* Saved Delivery Addresses */}
            <div className="setting-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h3 style={{ margin: 0 }}>📍 Saved Delivery Addresses</h3>
                <button
                  type="button"
                  style={{
                    background: "#ff5e00",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowAddAddressForm(!showAddAddressForm)}
                >
                  {showAddAddressForm ? "✕ Cancel" : "+ Add New"}
                </button>
              </div>

              {showAddAddressForm && (
                <form onSubmit={handleAddNewAddress} style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "14px" }}>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <select
                      value={newAddrLabel}
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                      style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    >
                      <option value="Home">🏠 Home</option>
                      <option value="Work">🏢 Work</option>
                      <option value="Other">📍 Other</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Flat / Building / Street address"
                      value={newAddrLine}
                      onChange={(e) => setNewAddrLine(e.target.value)}
                      style={{ flex: 1, padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                      required
                    />
                  </div>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <input
                      type="text"
                      placeholder="City"
                      value={newAddrCity}
                      onChange={(e) => setNewAddrCity(e.target.value)}
                      style={{ flex: 1, padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={newAddrPincode}
                      onChange={(e) => setNewAddrPincode(e.target.value)}
                      style={{ width: "100px", padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                    <button
                      type="submit"
                      style={{ background: "#10b981", color: "#fff", border: "none", borderRadius: "6px", padding: "6px 14px", fontWeight: "700", cursor: "pointer" }}
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              <div className="saved-addr-list">
                {savedAddresses.map((addr) => (
                  <div key={addr.id} className="saved-addr-item" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong>{addr.label === "Home" ? "🏠" : addr.label === "Work" ? "🏢" : "📍"} {addr.label} {addr.is_default && <span style={{ color: "#ff5e00", fontSize: "11px", fontWeight: "700" }}>★ DEFAULT</span>}</strong>
                      <p>{addr.address_line}, {addr.city} - {addr.pincode}</p>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {!addr.is_default && (
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", cursor: "pointer" }}
                        >
                          Make Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        style={{ background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", cursor: "pointer" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {savedAddresses.length === 0 && (
                  <p style={{ color: "#64748b", fontSize: "13px" }}>No saved addresses. Click "+ Add New" to save an address.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* LOCATION SELECTION MODAL */}
      {/* ======================================================== */}
      {showLocationModal && (
        <div className="modal-backdrop" onClick={() => setShowLocationModal(false)}>
          <div className="location-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Choose Delivery Location</h3>
              <button className="modal-close-btn" onClick={() => setShowLocationModal(false)}>✕</button>
            </div>
            <p className="modal-sub">Select your address to view nearby kitchens with instant delivery:</p>

            <button
              type="button"
              onClick={handleUseCurrentLocation}
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #ff5e00, #ff8c00)",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "10px 14px",
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
                marginBottom: "14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 4px 12px rgba(255, 94, 0, 0.25)",
              }}
            >
              📍 Detect My Current Location (Live GPS)
            </button>

            <div className="address-options">
              {[
                { title: "Home", addr: "42 MG Road, Indiranagar, Bengaluru", icon: "🏠" },
                { title: "Work / Office", addr: "Prestige Tech Park, Marathahalli, Bengaluru", icon: "💼" },
                { title: "Gym / Other", addr: "100 Feet Road, Koramangala 4th Block, Bengaluru", icon: "📍" },
              ].map((loc) => (
                <div
                  key={loc.title}
                  className="address-tile"
                  onClick={() => {
                    setCurrentLocation(loc.addr);
                    setShowLocationModal(false);
                  }}
                >
                  <span className="addr-icon">{loc.icon}</span>
                  <div>
                    <strong>{loc.title}</strong>
                    <small>{loc.addr}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RESTAURANT DETAILS MODAL */}
      {/* ======================================================== */}
      {selectedRestaurant && (
        <div className="modal-backdrop" onClick={() => setSelectedRestaurant(null)}>
          <div className="restaurant-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rest-modal-hero">
              <img
                src={selectedRestaurant.banner_image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"}
                alt={selectedRestaurant.name}
                className="rest-modal-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80";
                }}
              />
              <button className="btn-modal-x" onClick={() => setSelectedRestaurant(null)}>✕</button>
            </div>
            <div className="rest-modal-body">
              <div className="rest-modal-header">
                <div>
                  <h2>{selectedRestaurant.name}</h2>
                  <p>{selectedRestaurant.cuisine} • {selectedRestaurant.address || "Indiranagar, Bengaluru"}</p>
                </div>
                <div className="rest-modal-rating">★ {selectedRestaurant.rating}</div>
              </div>

              <div className="rest-info-bar">
                <span>🕒 10:00 AM - 11:30 PM</span>
                <span>⚡ Delivery: {selectedRestaurant.avg_delivery_time} mins</span>
                <span>🛡️ FSSAI Hygiene Certified</span>
              </div>

              <h3>Menu Offerings from {selectedRestaurant.name}</h3>
              <div className="rest-items-list">
                {items.slice(0, 6).map((it) => (
                  <div key={it.id} className="rest-item-row">
                    <img
                      src={resolveFoodImage(it.image, it.id)}
                      alt={it.name}
                      className="rest-item-thumb"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        const fallbackNum = ((Number(it.id || 1) - 1) % 32) + 1;
                        e.currentTarget.src = `/images/foods/food_${fallbackNum}.png`;
                      }}
                    />
                    <div className="rest-item-details">
                      <strong>{it.name}</strong>
                      <p>{it.description}</p>
                      <span className="rest-item-price">₹{it.price}</span>
                    </div>
                    {Number(cartItems[String(it.id)] || 0) > 0 ? (
                      <div className="dish-qty-counter" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="btn-qty-mini"
                          onClick={() => removeFromCart(it.id)}
                          title="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="qty-count-val">{cartItems[String(it.id)]}</span>
                        <button
                          type="button"
                          className="btn-qty-mini"
                          onClick={() => addToCart(it.id)}
                          title="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button className="btn-add-dish" onClick={() => addToCart(it.id)}>
                        + Add
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* FOOD CUSTOMIZATION MODAL (FeedME Dribbble style) */}
      {/* ======================================================== */}
      {selectedFood && (
        <div className="modal-backdrop" onClick={() => setSelectedFood(null)}>
          <div className="food-custom-modal" onClick={(e) => e.stopPropagation()}>
            <div className="custom-modal-hero">
              <img
                src={resolveFoodImage(selectedFood.image, selectedFood.id)}
                alt={selectedFood.name}
                className="custom-modal-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  const fallbackNum = ((Number(selectedFood.id || 1) - 1) % 32) + 1;
                  e.currentTarget.src = `/images/foods/food_${fallbackNum}.png`;
                }}
              />
              <button className="btn-modal-x" onClick={() => setSelectedFood(null)}>✕</button>
            </div>

            <div className="custom-modal-content">
              <div className="modal-dish-head">
                <div>
                  <h2>{selectedFood.name}</h2>
                  <span className="modal-dish-type">{selectedFood.food_type} • {selectedFood.calories} calories</span>
                </div>
                <strong className="modal-dish-price">₹{selectedFood.price}</strong>
              </div>
              <p className="modal-dish-desc">{selectedFood.description}</p>

              {/* Size Variants */}
              <div className="custom-section">
                <h4>1. Choose Portion Size</h4>
                <div className="variant-options">
                  {["Regular", "Medium (+₹30)", "Large (+₹60)"].map((sz) => (
                    <label key={sz} className={`variant-chip ${selectedSize === sz ? "active" : ""}`}>
                      <input
                        type="radio"
                        name="size"
                        checked={selectedSize === sz}
                        onChange={() => setSelectedSize(sz)}
                      />
                      {sz}
                    </label>
                  ))}
                </div>
              </div>

              {/* Add-ons */}
              <div className="custom-section">
                <h4>2. Extra Gourmet Toppings & Dips</h4>
                <div className="addons-list">
                  {[
                    { name: "Extra Melted Mozzarella", price: 35 },
                    { name: "Creamy Garlic Herb Dip", price: 25 },
                    { name: "Spicy Peri Peri Seasoning", price: 15 },
                    { name: "Crispy Sourdough Toast", price: 30 },
                  ].map((ad) => (
                    <label key={ad.name} className="addon-row">
                      <input
                        type="checkbox"
                        checked={selectedAddons.includes(ad.name)}
                        onChange={() => toggleAddon(ad.name)}
                      />
                      <span>{ad.name}</span>
                      <strong>+₹{ad.price}</strong>
                    </label>
                  ))}
                </div>
              </div>

              <button className="btn-add-to-cart-modal" onClick={handleAddCustomizedFood}>
                Add to Cart • ₹{selectedFood.price + (selectedSize.includes("Medium") ? 30 : selectedSize.includes("Large") ? 60 : 0)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1080P THEATER FULLSCREEN COMMERCIAL VIDEO MODAL */}
      {/* ======================================================== */}
      {showTheaterModal && (
        <div className="theater-modal-overlay" onClick={() => setShowTheaterModal(false)}>
          <div className="theater-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="theater-modal-header">
              <div className="theater-title-info">
                <span className="theater-badge">{HERO_VIDEOS[heroVideoIndex].tag}</span>
                <h2>{HERO_VIDEOS[heroVideoIndex].title}</h2>
              </div>
              <button
                type="button"
                className="theater-close-btn"
                onClick={() => setShowTheaterModal(false)}
                title="Close Theater"
              >
                ✕
              </button>
            </div>

            <div className="theater-video-wrapper">
              <video
                ref={theaterVideoRef}
                key={`theater-${HERO_VIDEOS[heroVideoIndex].src}`}
                src={HERO_VIDEOS[heroVideoIndex].src}
                className="theater-main-video"
                controls
                autoPlay
                playsInline
              />
            </div>

            <div className="theater-modal-footer">
              <div className="theater-dish-meta">
                <p>{HERO_VIDEOS[heroVideoIndex].desc}</p>
                <span className="theater-promo">🔥 Special Deal: Up to 50% OFF with code <strong>WELCOME50</strong></span>
              </div>
              <div className="theater-actions">
                <button
                  type="button"
                  className="btn-theater-order"
                  onClick={() => {
                    setShowTheaterModal(false);
                    setActiveTab("restaurants");
                  }}
                >
                  Order {HERO_VIDEOS[heroVideoIndex].title} Now →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ======================================================== */}
      {/* OFFICIAL TAX INVOICE & BILL OF SUPPLY MODAL              */}
      {/* ======================================================== */}
      <TaxInvoiceModal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        invoice={selectedInvoice}
        currentUser={currentUser}
        onOpenThermalPrinter={(inv) => {
          setSelectedInvoice(null);
          setThermalPrinterOrder(inv);
        }}
      />

      {/* ======================================================== */}
      {/* REALISTIC THERMAL RECEIPT PRINTER MICRO-INTERACTION      */}
      {/* ======================================================== */}
      <ReceiptPrinterModal
        isOpen={Boolean(thermalPrinterOrder)}
        onClose={() => setThermalPrinterOrder(null)}
        order={thermalPrinterOrder}
        autoStart={true}
      />
    </div>
  );
};

export default FeedMeApp;
