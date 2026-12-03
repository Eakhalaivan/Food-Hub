import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  MapPin,
  Package,
  Wallet,
  Heart,
  Shield,
  Bell,
  CreditCard,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  CheckCircle,
  Clock,
  ChevronRight,
  Star,
  Crown,
  LogOut,
  ExternalLink,
  Copy,
  Sparkles,
  RotateCcw,
  Receipt,
  Phone,
  Mail,
  Camera,
  Check,
  X,
  AlertCircle,
  Tag,
  ArrowRight,
  Search,
  Printer,
  Download,
  Eye,
  Navigation,
  Share2,
  Compass,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import CheckoutNavbar from "../Placeorder/components/CheckoutNavbar";
import ReceiptPrinterModal from "../../shared/components/ReceiptPrinter/ReceiptPrinterModal";
import TaxInvoiceModal from "../../shared/components/TaxInvoice/TaxInvoiceModal";
import "./ProfilePage.css";

const AVATAR_OPTIONS = [
  {
    id: "male-vector",
    gender: "Male",
    label: "Men (Vector Art)",
    src: "/avatar-male.svg",
    fallback: "/avatar-male.png",
    type: "Vector",
  },
  {
    id: "male-photo",
    gender: "Male",
    label: "Men (HD Portrait)",
    src: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
    fallback: "/avatar-male.svg",
    type: "HD Photo",
  },
  {
    id: "male-classic",
    gender: "Male",
    label: "Men (Classic)",
    src: "/avatar-male.png",
    fallback: "/avatar-male.svg",
    type: "Classic",
  },
  {
    id: "female-vector",
    gender: "Female",
    label: "Female (Vector Art)",
    src: "/avatar-female.svg",
    fallback: "/avatar-female.png",
    type: "Vector",
  },
  {
    id: "female-photo",
    gender: "Female",
    label: "Female (HD Portrait)",
    src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    fallback: "/avatar-female.svg",
    type: "HD Photo",
  },
  {
    id: "female-classic",
    gender: "Female",
    label: "Female (Classic)",
    src: "/avatar-female.png",
    fallback: "/avatar-female.svg",
    type: "Classic",
  },
];

const INITIAL_ORDERS = [
  {
    id: 1042,
    customerName: "Arun Kumar",
    restaurant_name: "Biryani House",
    restaurant_image: "/checkout-thumb-biryani.png",
    restaurant_address: "T. Nagar, Chennai • 1.8 km",
    status: "Preparing",
    delivery_step: 2, // 1: Confirmed, 2: Kitchen, 3: On The Way, 4: Delivered
    estimated_delivery: "20 - 25 mins",
    payment_method: "Credit / Debit Card (•••• 4289)",
    total_amount: 275.0,
    delivery_address: "123 Anna Salai, T. Nagar, Chennai - 600017",
    createdAt: new Date().toISOString(),
    items: [
      {
        item_name: "Royal Chicken Dum Biryani",
        quantity: 1,
        price: 220,
        isVeg: false,
        image: "/checkout-thumb-biryani.png",
        variant: "Regular • Extra Spicy with Mirchi Ka Salan",
      },
      {
        item_name: "Chilled Coca Cola Can",
        quantity: 1,
        price: 30,
        isVeg: true,
        image: "/checkout-thumb-coke.png",
        variant: "330ml Chilled",
      },
    ],
    billing: {
      itemTotal: 250.0,
      deliveryFee: 0.0, // VIP Free
      platformFee: 10.0,
      taxGST: 15.0,
      discount: 25.0, // Coupon WELCOME10
      finalTotal: 275.0,
    },
    rider: {
      name: "Karthik R.",
      phone: "+91 94450 12389",
      rating: 4.9,
      vehicle: "Honda Activa (TN 09 BK 4521)",
    },
  },
  {
    id: 1028,
    customerName: "Arun Kumar",
    restaurant_name: "The Royal Green Bowl",
    restaurant_image: "/food_1.png",
    restaurant_address: "Alwarpet, Chennai • 3.2 km",
    status: "Delivered",
    delivery_step: 4,
    estimated_delivery: "Delivered at 1:45 PM",
    payment_method: "UPI (Google Pay)",
    total_amount: 320.0,
    delivery_address: "123 Anna Salai, T. Nagar, Chennai - 600017",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    items: [
      {
        item_name: "Mediterranean Greek Salad",
        quantity: 1,
        price: 180,
        isVeg: true,
        image: "/food_1.png",
        variant: "Organic Feta & Extra Virgin Olive Oil",
      },
      {
        item_name: "Crispy Clover Salad Bowl",
        quantity: 1,
        price: 140,
        isVeg: true,
        image: "/food_2.png",
        variant: "Honey Mustard Herb Dressing",
      },
    ],
    billing: {
      itemTotal: 320.0,
      deliveryFee: 0.0,
      platformFee: 10.0,
      taxGST: 16.0,
      discount: 26.0,
      finalTotal: 320.0,
    },
    rider: {
      name: "Senthil Nathan",
      phone: "+91 98401 99234",
      rating: 4.8,
      vehicle: "TVS Jupiter (TN 07 CA 8820)",
    },
  },
  {
    id: 1014,
    customerName: "Arun Kumar",
    restaurant_name: "Spice Garden",
    restaurant_image: "/food_3.png",
    restaurant_address: "Nungambakkam, Chennai • 2.5 km",
    status: "Delivered",
    delivery_step: 4,
    estimated_delivery: "Delivered at 8:15 PM",
    payment_method: "Cash on Delivery",
    total_amount: 450.0,
    delivery_address: "Olympia Tech Park, Guindy, Chennai - 600032",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    items: [
      {
        item_name: "Signature Butter Chicken",
        quantity: 1,
        price: 280,
        isVeg: false,
        image: "/food_3.png",
        variant: "Rich Makhani Cream Gravy",
      },
      {
        item_name: "Tandoori Garlic Naan (x2)",
        quantity: 2,
        price: 120,
        isVeg: true,
        image: "/food_4.png",
        variant: "Topped with Roasted Garlic Butter",
      },
      {
        item_name: "Sweet Gulab Jamun (2 pcs)",
        quantity: 1,
        price: 50,
        isVeg: true,
        image: "/food_5.png",
        variant: "Warm Cardamom Saffron Syrup",
      },
    ],
    billing: {
      itemTotal: 450.0,
      deliveryFee: 0.0,
      platformFee: 10.0,
      taxGST: 22.5,
      discount: 32.5,
      finalTotal: 450.0,
    },
    rider: {
      name: "Manoj Kumar",
      phone: "+91 97910 88241",
      rating: 4.9,
      vehicle: "Hero Splendor (TN 02 BE 1190)",
    },
  },
];

const INITIAL_TRANSACTIONS = [
  {
    id: "TXN-9021",
    type: "debit",
    amount: 275.0,
    title: "Order #FH-1042 • Biryani House",
    category: "Food Order",
    date: "Today, 1:15 PM",
    status: "Completed",
  },
  {
    id: "TXN-8842",
    type: "credit",
    amount: 50.0,
    title: "VIP Weekend Biryani Cashback",
    category: "Cashback Reward",
    date: "Yesterday, 3:30 PM",
    status: "Credited",
  },
  {
    id: "TXN-7619",
    type: "credit",
    amount: 500.0,
    title: "Wallet Top-Up via UPI (GPay)",
    category: "Wallet Top-up",
    date: "14 Nov 2026",
    status: "Success",
  },
  {
    id: "TXN-6540",
    type: "credit",
    amount: 100.0,
    title: "Referral Bonus • Rajesh Joined",
    category: "Refer & Earn",
    date: "10 Nov 2026",
    status: "Credited",
  },
  {
    id: "TXN-5120",
    type: "debit",
    amount: 320.0,
    title: "Order #FH-1028 • The Royal Green Bowl",
    category: "Food Order",
    date: "12 Nov 2026",
    status: "Completed",
  },
];

const ProfilePage = () => {
  const navigate = useNavigate();
  const { cartItems, food_list, addToCart } = useContext(StoreContext);

  // Active Tab: "details" | "orders" | "addresses" | "wallet" | "favorites"
  const [activeTab, setActiveTab] = useState("details");
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  // User state
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const u = localStorage.getItem("user");
      return u
        ? JSON.parse(u)
        : {
            name: "Arun Kumar",
            email: "arun.kumar@foodhub.com",
            phone: "+91 98765 43210",
            gender: "Male",
            avatar: "/avatar-male.svg",
            role: "customer",
          };
    } catch {
      return {
        name: "Arun Kumar",
        email: "arun.kumar@foodhub.com",
        phone: "+91 98765 43210",
        gender: "Male",
        avatar: "/avatar-male.svg",
        role: "customer",
      };
    }
  });

  // Keep user profile state in sync with localStorage across navbar & tabs
  useEffect(() => {
    const handleStorage = () => {
      try {
        const u = localStorage.getItem("user");
        if (u) {
          const parsed = JSON.parse(u);
          setCurrentUser(parsed);
          setProfileForm((prev) => ({
            ...prev,
            name: parsed.name || prev.name,
            email: parsed.email || prev.email,
            phone: parsed.phone || prev.phone,
            gender: parsed.gender || prev.gender,
          }));
        }
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Edit Personal Profile state
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "Arun Kumar",
    email: currentUser?.email || "arun.kumar@foodhub.com",
    phone: currentUser?.phone || "+91 98765 43210",
    dob: "1996-08-14",
    gender: currentUser?.gender || "Male",
  });

  // Password state
  const [passwordForm, setPasswordForm] = useState({
    current: "",
    newPass: "",
    confirmPass: "",
  });

  // Notification toggles
  const [notifications, setNotifications] = useState({
    orderSms: true,
    whatsappLive: true,
    promoEmail: false,
    appPush: true,
  });

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const showToast = (msg, type = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(""), 3500);
  };

  // =========================================================================
  // TAB 1: ORDERS & RECEIPTS ENHANCED STATE
  // =========================================================================
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("foodhub_user_orders");
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [orderFilter, setOrderFilter] = useState("all"); // "all" | "active" | "delivered"
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState(null); // For Tax Invoice Modal
  const [thermalPrinterOrder, setThermalPrinterOrder] = useState(null); // For Realistic Receipt Printer Simulation
  const [activeTrackingOrder, setActiveTrackingOrder] = useState(null); // For Live Track Modal
  const [activeReviewOrder, setActiveReviewOrder] = useState(null); // For Review Modal
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewFeedbackText, setReviewFeedbackText] = useState("");

  // Sync orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("foodhub_user_orders", JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  // =========================================================================
  // TAB 2: DELIVERY ADDRESSES ENHANCED STATE
  // =========================================================================
  const [addresses, setAddresses] = useState(() => {
    try {
      const saved = localStorage.getItem("foodhub_addresses");
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: "addr-1",
              type: "Home",
              tag: "Default",
              receiver_name: currentUser?.name || "Arun Kumar",
              address_line: "Flat 4B, Emerald Heights, 123 Anna Salai, T. Nagar",
              city: "Chennai",
              pincode: "600017",
              landmark: "Opposite Panagal Park Bus Stop",
              phone: currentUser?.phone || "+91 98765 43210",
              instructions: "Ring bell twice • Leave package at door",
              isDefault: true,
            },
            {
              id: "addr-2",
              type: "Work",
              tag: "Office",
              receiver_name: currentUser?.name || "Arun Kumar",
              address_line: "Olympia Tech Park, 4th Floor, Phase II, Guindy",
              city: "Chennai",
              pincode: "600032",
              landmark: "Near Guindy Metro Station",
              phone: currentUser?.phone || "+91 98765 43210",
              instructions: "Call upon arrival • Hand over at main security desk",
              isDefault: false,
            },
            {
              id: "addr-3",
              type: "Other",
              tag: "Parents",
              receiver_name: "Ramanathan K.",
              address_line: "Plot 24, 3rd Cross Street, Gandhinagar, Adyar",
              city: "Chennai",
              pincode: "600020",
              landmark: "Behind Adyar Ananda Bhavan",
              phone: "+91 94440 55123",
              instructions: "Senior citizen home • Please deliver with care",
              isDefault: false,
            },
          ];
    } catch {
      return [];
    }
  });

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [modalAddress, setModalAddress] = useState({
    id: null,
    type: "Home",
    receiver_name: currentUser?.name || "Arun Kumar",
    address_line: "",
    city: "Chennai",
    pincode: "600017",
    landmark: "",
    phone: currentUser?.phone || "+91 98765 43210",
    instructions: "Leave package at door",
    isDefault: false,
  });

  useEffect(() => {
    try {
      localStorage.setItem("foodhub_addresses", JSON.stringify(addresses));
    } catch (e) {
      console.error(e);
    }
  }, [addresses]);

  // =========================================================================
  // TAB 3: WALLET & COUPONS ENHANCED STATE
  // =========================================================================
  const [walletBalance, setWalletBalance] = useState(() => {
    try {
      const b = localStorage.getItem("foodhub_wallet_balance");
      return b ? parseFloat(b) : 350.0;
    } catch {
      return 350.0;
    }
  });

  const [walletTransactions, setWalletTransactions] = useState(() => {
    try {
      const t = localStorage.getItem("foodhub_wallet_txns");
      return t ? JSON.parse(t) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [customTopUpAmount, setCustomTopUpAmount] = useState(500);
  const [couponCategoryFilter, setCouponCategoryFilter] = useState("all");

  useEffect(() => {
    try {
      localStorage.setItem("foodhub_wallet_balance", walletBalance.toString());
      localStorage.setItem("foodhub_wallet_txns", JSON.stringify(walletTransactions));
    } catch (e) {
      console.error(e);
    }
  }, [walletBalance, walletTransactions]);

  const coupons = [
    {
      code: "BIRYANI50",
      discount: "50% OFF",
      badge: "HOT DEAL",
      title: "Biryani House Special Deal",
      desc: "Save up to ₹100 on Biryani & rice bowls above ₹199",
      expires: "Valid till 28 Nov 2026",
      category: "Biryani",
      minOrder: 199,
      gradient: "linear-gradient(135deg, #FF6500, #E94E00)",
    },
    {
      code: "WELCOME10",
      discount: "FLAT ₹25 OFF",
      badge: "VIP EXCLUSIVE",
      title: "Loyalty Appreciation Discount",
      desc: "Enjoy ₹25 instant discount on any cart value with no minimum limit",
      expires: "Valid till 30 Nov 2026",
      category: "All",
      minOrder: 0,
      gradient: "linear-gradient(135deg, #059669, #047857)",
    },
    {
      code: "FREESHIP",
      discount: "FREE DELIVERY",
      badge: "ZERO FEE",
      title: "Complimentary Express Delivery",
      desc: "Zero delivery fees on all restaurant orders within 10 km",
      expires: "Valid till 31 Dec 2026",
      category: "Delivery",
      minOrder: 149,
      gradient: "linear-gradient(135deg, #2563EB, #1D4ED8)",
    },
    {
      code: "GOLDVIP20",
      discount: "20% CASHBACK",
      badge: "WALLET CASH",
      title: "FoodHub Wallet Reward Boost",
      desc: "Get 20% cashback up to ₹150 directly in your FoodHub Wallet",
      expires: "Valid till 15 Dec 2026",
      category: "VIP",
      minOrder: 299,
      gradient: "linear-gradient(135deg, #D97706, #B45309)",
    },
  ];

  // =========================================================================
  // TAB 4: FAVORITE DISHES ENHANCED STATE
  // =========================================================================
  const [favoriteCategory, setFavoriteCategory] = useState("all");
  const [favoritesSearchQuery, setFavoritesSearchQuery] = useState("");
  const [favoritesList, setFavoritesList] = useState([
    {
      id: "fav-1",
      name: "Chicken Biryani",
      restaurant: "Biryani House",
      price: 220,
      originalPrice: 260,
      rating: 4.9,
      reviewCount: "14.2k",
      category: "Biryani",
      isVeg: false,
      image: "/checkout-thumb-biryani.png",
      spice: "Medium Spicy",
      description: "Fragrant basmati rice slow-cooked with tender marinated chicken & saffron herbs.",
    },
    {
      id: "fav-2",
      name: "Greek Salad",
      restaurant: "The Royal Green Bowl",
      price: 180,
      originalPrice: 210,
      rating: 4.8,
      reviewCount: "5.4k",
      category: "Salads",
      isVeg: true,
      image: "/food_1.png",
      spice: "Mild Herb",
      description: "Crisp cucumbers, kalamata olives, cherry tomatoes and organic Greek feta cheese.",
    },
    {
      id: "fav-3",
      name: "Butter Chicken",
      restaurant: "Spice Garden",
      price: 280,
      originalPrice: 320,
      rating: 4.9,
      reviewCount: "9.8k",
      category: "Curries",
      isVeg: false,
      image: "/food_3.png",
      spice: "Rich Mild",
      description: "Tender tandoori chicken simmered in a velvety butter, tomato and cashew gravy.",
    },
    {
      id: "fav-4",
      name: "Garlic Naan (2 Pcs)",
      restaurant: "Spice Garden",
      price: 60,
      originalPrice: 80,
      rating: 4.7,
      reviewCount: "6.1k",
      category: "Curries",
      isVeg: true,
      image: "/food_4.png",
      spice: "Aromatic Garlic",
      description: "Traditional tandoor-baked flatbread brushed with crushed garlic and melted butter.",
    },
    {
      id: "fav-5",
      name: "Clover Fresh Salad",
      restaurant: "The Royal Green Bowl",
      price: 140,
      originalPrice: 170,
      rating: 4.6,
      reviewCount: "3.2k",
      category: "Salads",
      isVeg: true,
      image: "/food_2.png",
      spice: "Zesty Vinaigrette",
      description: "Farm fresh clover greens, avocado slices, toasted walnuts and lemon dressing.",
    },
    {
      id: "fav-6",
      name: "Chilled Coca Cola",
      restaurant: "Beverage Hub",
      price: 30,
      originalPrice: 40,
      rating: 4.8,
      reviewCount: "18k",
      category: "Beverages",
      isVeg: true,
      image: "/checkout-thumb-coke.png",
      spice: "Ice Chilled",
      description: "Refreshing classic carbonated soft drink served chilled at 4°C.",
    },
  ]);

  // Cart count
  const cartTotalCount = Object.values(cartItems || {}).reduce(
    (sum, q) => sum + (Number(q) || 0),
    0
  );

  // Avatar Helpers
  const getActiveAvatarSrc = () => {
    if (currentUser?.avatar) return currentUser.avatar;
    if (currentUser?.gender === "Female") return "/avatar-female.svg";
    return "/avatar-male.svg";
  };

  const getActiveAvatarFallback = () => {
    if (currentUser?.gender === "Female") {
      return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80";
    }
    return "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80";
  };

  const handleSelectAvatar = (selectedOption) => {
    const isFemale = selectedOption.gender === "Female";
    const updated = {
      ...currentUser,
      avatar: selectedOption.src,
      gender: selectedOption.gender,
    };
    setCurrentUser(updated);
    setProfileForm((prev) => ({
      ...prev,
      gender: selectedOption.gender,
      ...(isFemale && prev.name === "Arun Kumar"
        ? { name: "Priya Sharma", email: "priya.sharma@foodhub.com" }
        : {}),
      ...(!isFemale && prev.name === "Priya Sharma"
        ? { name: "Arun Kumar", email: "arun.kumar@foodhub.com" }
        : {}),
    }));

    try {
      localStorage.setItem("user", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      console.error(err);
    }
    showToast(`Profile avatar set to ${selectedOption.label}!`);
    setShowAvatarModal(false);
  };

  // Handlers
  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = {
      ...currentUser,
      name: profileForm.name,
      email: profileForm.email,
      phone: profileForm.phone,
      dob: profileForm.dob,
      gender: profileForm.gender,
      avatar: currentUser?.avatar || (profileForm.gender === "Female" ? "/avatar-female.svg" : "/avatar-male.svg"),
    };
    setCurrentUser(updated);
    try {
      localStorage.setItem("user", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error(e);
    }
    showToast("Profile details updated successfully!");
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (!passwordForm.current) {
      showToast("Please enter your current password.", "error");
      return;
    }
    if (passwordForm.newPass.length < 6) {
      showToast("New password must be at least 6 characters.", "error");
      return;
    }
    if (passwordForm.newPass !== passwordForm.confirmPass) {
      showToast("New passwords do not match.", "error");
      return;
    }
    setPasswordForm({ current: "", newPass: "", confirmPass: "" });
    showToast("Password updated securely!");
  };

  // Address Actions
  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!modalAddress.address_line.trim()) {
      showToast("Please enter street address.", "error");
      return;
    }

    if (modalAddress.id) {
      setAddresses((prev) =>
        prev.map((a) =>
          a.id === modalAddress.id
            ? {
                ...a,
                type: modalAddress.type,
                receiver_name: modalAddress.receiver_name,
                address_line: modalAddress.address_line.trim(),
                city: modalAddress.city,
                pincode: modalAddress.pincode,
                landmark: modalAddress.landmark,
                phone: modalAddress.phone,
                instructions: modalAddress.instructions,
                isDefault: modalAddress.isDefault,
              }
            : modalAddress.isDefault
            ? { ...a, isDefault: false }
            : a
        )
      );
      showToast("Delivery address updated!");
    } else {
      const newAddr = {
        id: `addr-${Date.now()}`,
        type: modalAddress.type,
        tag: modalAddress.type,
        receiver_name: modalAddress.receiver_name || currentUser?.name || "Customer",
        address_line: modalAddress.address_line.trim(),
        city: modalAddress.city || "Chennai",
        pincode: modalAddress.pincode || "600017",
        landmark: modalAddress.landmark || "",
        phone: modalAddress.phone || currentUser?.phone || "+91 98765 43210",
        instructions: modalAddress.instructions || "Leave at door",
        isDefault: addresses.length === 0 || modalAddress.isDefault,
      };
      if (newAddr.isDefault) {
        setAddresses((prev) => [newAddr, ...prev.map((a) => ({ ...a, isDefault: false }))]);
      } else {
        setAddresses((prev) => [newAddr, ...prev]);
      }
      showToast("New delivery address saved!");
    }
    setShowAddressModal(false);
  };

  const handleSetDefaultAddress = (id) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
    showToast("Default address updated for express checkout!");
  };

  const handleDeleteAddress = (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast("Address removed from your address book.");
  };

  // Reorder Handler
  const handleReorder = (order) => {
    if (order.items && order.items.length > 0) {
      order.items.forEach((it) => {
        const found = (food_list || []).find((f) => f.name === it.item_name);
        const itemId = found ? found.id : "1";
        addToCart(itemId);
      });
      showToast(`Items from order #${order.id} added to basket!`);
      setTimeout(() => navigate("/cart"), 500);
    }
  };

  // Wallet Top-Up Handler
  const handleProcessTopUp = (amount) => {
    const num = Number(amount);
    if (!num || num <= 0) return;
    const cashback = num >= 1000 ? 80 : num >= 500 ? 30 : num >= 200 ? 10 : 0;
    const finalCredit = num + cashback;

    setWalletBalance((prev) => prev + finalCredit);
    const newTxn = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      type: "credit",
      amount: finalCredit,
      title: `Wallet Top-Up via UPI (${cashback > 0 ? `Includes ₹${cashback} Cashback` : "Instant Credit"})`,
      category: "Wallet Top-up",
      date: "Just now",
      status: "Success",
    };
    setWalletTransactions((prev) => [newTxn, ...prev]);
    showToast(`₹${finalCredit.toFixed(2)} added to FoodHub Wallet!`);
    setShowTopUpModal(false);
  };

  // Favorite toggle
  const handleToggleFavorite = (item) => {
    const exists = favoritesList.some((f) => f.id === item.id);
    if (exists) {
      setFavoritesList((prev) => prev.filter((f) => f.id !== item.id));
      showToast(`Removed "${item.name}" from favorites.`);
    } else {
      setFavoritesList((prev) => [item, ...prev]);
      showToast(`Added "${item.name}" to favorites!`);
    }
  };

  // Copy code helper
  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    showToast(`Coupon code ${code} copied to clipboard!`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "active") {
      if (o.status !== "Preparing" && o.status !== "On the way") return false;
    }
    if (orderFilter === "delivered") {
      if (o.status !== "Delivered") return false;
    }
    if (orderSearchQuery.trim()) {
      const q = orderSearchQuery.toLowerCase();
      const matchRest = o.restaurant_name?.toLowerCase().includes(q);
      const matchItem = (o.items || []).some((it) => it.item_name?.toLowerCase().includes(q));
      const matchId = o.id?.toString().includes(q);
      if (!matchRest && !matchItem && !matchId) return false;
    }
    return true;
  });

  // Filtered Favorites
  const filteredFavorites = favoritesList.filter((f) => {
    if (favoriteCategory !== "all" && f.category !== favoriteCategory) return false;
    if (favoritesSearchQuery.trim()) {
      const q = favoritesSearchQuery.toLowerCase();
      const matchName = f.name?.toLowerCase().includes(q);
      const matchRest = f.restaurant?.toLowerCase().includes(q);
      if (!matchName && !matchRest) return false;
    }
    return true;
  });

  return (
    <div className="luxury-profile-page-viewport">
      {/* 1. TOP FLOATING NAVIGATION BAR */}
      <CheckoutNavbar cartCount={cartTotalCount} />

      {/* Toast Feedback Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            className={`profile-toast-alert ${toastType}`}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
          >
            {toastType === "success" ? (
              <CheckCircle2 size={16} className="toast-icon" />
            ) : (
              <AlertCircle size={16} className="toast-icon" />
            )}
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="profile-main-container">
        {/* ========================================================= */}
        {/* HERO PROFILE SUMMARY HEADER CARD                          */}
        {/* ========================================================= */}
        <section className="profile-hero-banner-card">
          <div className="profile-hero-banner-content">
            {/* Avatar & Identifiers */}
            <div className="profile-avatar-block">
              <div className="profile-avatar-circle-wrapper">
                <img
                  src={getActiveAvatarSrc()}
                  alt="Customer Avatar"
                  className="profile-avatar-photo"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getActiveAvatarFallback();
                  }}
                />
                <button
                  type="button"
                  className="avatar-change-btn"
                  title="Choose profile avatar"
                  onClick={() => setShowAvatarModal(true)}
                >
                  <Camera size={13} />
                </button>
              </div>

              <div className="profile-user-identity">
                <div className="name-crown-row">
                  <h1 className="profile-user-name">{currentUser?.name || "Customer User"}</h1>
                  <span className="vip-gold-pill">
                    <Crown size={13} className="crown-icon" />
                    <span>VIP Gold</span>
                  </span>
                </div>

                <div className="profile-contact-meta-row">
                  <span className="meta-pill">
                    <Mail size={13} className="meta-icon" />
                    <span>{currentUser?.email || "customer@foodhub.com"}</span>
                  </span>
                  <span className="meta-pill">
                    <Phone size={13} className="meta-icon" />
                    <span>{currentUser?.phone || "+91 98765 43210"}</span>
                    <span className="verified-check" title="Verified phone">✓</span>
                  </span>
                </div>

                {/* Quick Avatar Toggle for Men / Female */}
                <div className="profile-avatar-quick-switch">
                  <span className="quick-switch-label">Profile Image:</span>
                  <button
                    type="button"
                    className={`avatar-quick-pill ${(!currentUser?.gender || currentUser?.gender === "Male") ? "active" : ""}`}
                    onClick={() => handleSelectAvatar(AVATAR_OPTIONS[0])}
                    title="Set Male Profile Image"
                  >
                    <span>👨 Men</span>
                    {(!currentUser?.gender || currentUser?.gender === "Male") && (
                      <Check size={12} className="check-mini" />
                    )}
                  </button>
                  <button
                    type="button"
                    className={`avatar-quick-pill ${currentUser?.gender === "Female" ? "active" : ""}`}
                    onClick={() => handleSelectAvatar(AVATAR_OPTIONS[3])}
                    title="Set Female Profile Image"
                  >
                    <span>👩 Female</span>
                    {currentUser?.gender === "Female" && (
                      <Check size={12} className="check-mini" />
                    )}
                  </button>
                  <button
                    type="button"
                    className="avatar-quick-pill more-btn"
                    onClick={() => setShowAvatarModal(true)}
                    title="Browse all avatar options"
                  >
                    <Sparkles size={12} />
                    <span>Styles</span>
                  </button>
                </div>
              </div>
            </div>

            {/* VIP Perks Pill */}
            <div className="profile-vip-perks-box">
              <div className="perks-badge-row">
                <Sparkles size={14} className="sparkle-gold" />
                <strong>FoodHub VIP Member</strong>
              </div>
              <p className="perks-caption">
                Enjoy ₹0 Delivery Fee on all restaurant orders above ₹199 &amp; priority kitchen preparation.
              </p>
            </div>
          </div>

          {/* Quick Stats Strip */}
          <div className="profile-stats-strip">
            <div className="stat-card-item">
              <span className="stat-icon-circle bag">
                <Package size={16} />
              </span>
              <div className="stat-card-data">
                <strong>{orders.length}</strong>
                <small>Orders Placed</small>
              </div>
            </div>

            <div className="stat-card-item">
              <span className="stat-icon-circle coin">
                <Star size={16} />
              </span>
              <div className="stat-card-data">
                <strong>480 Pts</strong>
                <small>Foodie Coins</small>
              </div>
            </div>

            <div className="stat-card-item">
              <span className="stat-icon-circle wallet">
                <Wallet size={16} />
              </span>
              <div className="stat-card-data">
                <strong>₹{walletBalance.toFixed(2)}</strong>
                <small>Wallet Cash</small>
              </div>
            </div>

            <div className="stat-card-item">
              <span className="stat-icon-circle map">
                <MapPin size={16} />
              </span>
              <div className="stat-card-data">
                <strong>{addresses.length}</strong>
                <small>Saved Places</small>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE NAVIGATION TABS & ACTIVE PANE                 */}
        {/* ========================================================= */}
        <div className="profile-tabs-content-layout">
          {/* Left Vertical Nav Tabs Menu */}
          <aside className="profile-sidebar-tabs">
            <button
              type="button"
              className={`profile-tab-btn ${activeTab === "details" ? "active" : ""}`}
              onClick={() => setActiveTab("details")}
            >
              <User size={16} className="tab-btn-icon" />
              <span>Personal Details</span>
              <ChevronRight size={14} className="tab-arrow-icon" />
            </button>

            <button
              type="button"
              className={`profile-tab-btn ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              <Package size={16} className="tab-btn-icon" />
              <span>Orders &amp; Receipts</span>
              <span className="tab-count-badge">{orders.length}</span>
              <ChevronRight size={14} className="tab-arrow-icon" />
            </button>

            <button
              type="button"
              className={`profile-tab-btn ${activeTab === "addresses" ? "active" : ""}`}
              onClick={() => setActiveTab("addresses")}
            >
              <MapPin size={16} className="tab-btn-icon" />
              <span>Delivery Addresses</span>
              <span className="tab-count-badge">{addresses.length}</span>
              <ChevronRight size={14} className="tab-arrow-icon" />
            </button>

            <button
              type="button"
              className={`profile-tab-btn ${activeTab === "wallet" ? "active" : ""}`}
              onClick={() => setActiveTab("wallet")}
            >
              <Wallet size={16} className="tab-btn-icon" />
              <span>Wallet &amp; Coupons</span>
              <ChevronRight size={14} className="tab-arrow-icon" />
            </button>

            <button
              type="button"
              className={`profile-tab-btn ${activeTab === "favorites" ? "active" : ""}`}
              onClick={() => setActiveTab("favorites")}
            >
              <Heart size={16} className="tab-btn-icon" />
              <span>Favorite Dishes</span>
              <span className="tab-count-badge">{favoritesList.length}</span>
              <ChevronRight size={14} className="tab-arrow-icon" />
            </button>

            <div className="tab-sidebar-divider" />

            <button
              type="button"
              className="profile-tab-btn logout-tab-btn"
              onClick={handleLogout}
            >
              <LogOut size={16} className="tab-btn-icon" />
              <span>Log Out of FoodHub</span>
            </button>
          </aside>

          {/* Right Main Tab Pane Container */}
          <div className="profile-tab-body-pane">
            {/* ---------------------------------------------------- */}
            {/* TAB 1: PERSONAL DETAILS & SECURITY                   */}
            {/* ---------------------------------------------------- */}
            {activeTab === "details" && (
              <motion.div
                className="profile-pane-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="pane-header-row">
                  <div>
                    <h2 className="pane-title">Personal Information</h2>
                    <p className="pane-subtitle">Manage your profile details and preferences</p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="profile-edit-form">
                  <div className="form-fields-grid">
                    <div className="form-field-group">
                      <label className="field-label">Full Name</label>
                      <div className="field-input-box">
                        <User size={16} className="field-icon" />
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, name: e.target.value })
                          }
                          required
                          className="field-input"
                        />
                      </div>
                    </div>

                    <div className="form-field-group">
                      <label className="field-label">Email Address</label>
                      <div className="field-input-box">
                        <Mail size={16} className="field-icon" />
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, email: e.target.value })
                          }
                          required
                          className="field-input"
                        />
                      </div>
                    </div>

                    <div className="form-field-group">
                      <label className="field-label">Phone Number</label>
                      <div className="field-input-box">
                        <Phone size={16} className="field-icon" />
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, phone: e.target.value })
                          }
                          required
                          className="field-input"
                        />
                      </div>
                    </div>

                    <div className="form-field-group">
                      <label className="field-label">Date of Birth</label>
                      <div className="field-input-box">
                        <input
                          type="date"
                          value={profileForm.dob}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, dob: e.target.value })
                          }
                          className="field-input"
                        />
                      </div>
                    </div>

                    {/* Gender & Avatar Preference */}
                    <div className="form-field-group full-width-field">
                      <label className="field-label">Gender &amp; Profile Avatar</label>
                      <div className="gender-cards-row">
                        <button
                          type="button"
                          className={`gender-selection-card ${profileForm.gender === "Male" ? "active" : ""}`}
                          onClick={() => {
                            setProfileForm((prev) => ({ ...prev, gender: "Male" }));
                            handleSelectAvatar(AVATAR_OPTIONS[0]);
                          }}
                        >
                          <img
                            src="/avatar-male.svg"
                            alt="Male"
                            className="gender-avatar-thumb"
                          />
                          <div className="gender-card-text">
                            <strong>Male</strong>
                            <small>Men Avatar (Arun Kumar)</small>
                          </div>
                          {profileForm.gender === "Male" && (
                            <Check size={16} className="active-check-icon" />
                          )}
                        </button>

                        <button
                          type="button"
                          className={`gender-selection-card ${profileForm.gender === "Female" ? "active" : ""}`}
                          onClick={() => {
                            setProfileForm((prev) => ({
                              ...prev,
                              gender: "Female",
                              ...(prev.name === "Arun Kumar"
                                ? { name: "Priya Sharma", email: "priya.sharma@foodhub.com" }
                                : {}),
                            }));
                            handleSelectAvatar(AVATAR_OPTIONS[3]);
                          }}
                        >
                          <img
                            src="/avatar-female.svg"
                            alt="Female"
                            className="gender-avatar-thumb"
                          />
                          <div className="gender-card-text">
                            <strong>Female</strong>
                            <small>Female Avatar (Priya Sharma)</small>
                          </div>
                          {profileForm.gender === "Female" && (
                            <Check size={16} className="active-check-icon" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="form-submit-row">
                    <button type="submit" className="btn-primary-orange">
                      <span>Save Profile Changes</span>
                    </button>
                  </div>
                </form>

                {/* Password & Security Section */}
                <div className="pane-section-divider" />

                <div className="pane-sub-section">
                  <h3 className="section-sub-title">Security &amp; Password</h3>
                  <p className="pane-subtitle">Ensure your FoodHub account remains secure</p>

                  <form onSubmit={handleUpdatePassword} className="password-update-form">
                    <div className="form-fields-grid">
                      <div className="form-field-group">
                        <label className="field-label">Current Password</label>
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={passwordForm.current}
                          onChange={(e) =>
                            setPasswordForm({ ...passwordForm, current: e.target.value })
                          }
                          className="field-input-plain"
                        />
                      </div>

                      <div className="form-field-group">
                        <label className="field-label">New Password</label>
                        <input
                          type="password"
                          placeholder="Min 6 characters"
                          value={passwordForm.newPass}
                          onChange={(e) =>
                            setPasswordForm({ ...passwordForm, newPass: e.target.value })
                          }
                          className="field-input-plain"
                        />
                      </div>

                      <div className="form-field-group">
                        <label className="field-label">Confirm New Password</label>
                        <input
                          type="password"
                          placeholder="Repeat new password"
                          value={passwordForm.confirmPass}
                          onChange={(e) =>
                            setPasswordForm({ ...passwordForm, confirmPass: e.target.value })
                          }
                          className="field-input-plain"
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn-secondary-dark">
                      <span>Update Password</span>
                    </button>
                  </form>
                </div>

                {/* Communication Preferences */}
                <div className="pane-section-divider" />

                <div className="pane-sub-section">
                  <h3 className="section-sub-title">Notifications &amp; Alerts</h3>
                  <div className="notification-toggles-list">
                    <label className="notif-toggle-row">
                      <div className="notif-text">
                        <strong>Order Status SMS</strong>
                        <small>Receive text messages when your rider is nearby</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.orderSms}
                        onChange={(e) =>
                          setNotifications({ ...notifications, orderSms: e.target.checked })
                        }
                        className="notif-switch-input"
                      />
                    </label>

                    <label className="notif-toggle-row">
                      <div className="notif-text">
                        <strong>WhatsApp Live Tracking</strong>
                        <small>Get real-time live map link and updates on WhatsApp</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.whatsappLive}
                        onChange={(e) =>
                          setNotifications({ ...notifications, whatsappLive: e.target.checked })
                        }
                        className="notif-switch-input"
                      />
                    </label>

                    <label className="notif-toggle-row">
                      <div className="notif-text">
                        <strong>Discount &amp; Promotion Emails</strong>
                        <small>Weekend offers, biryani deals and personalized rewards</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.promoEmail}
                        onChange={(e) =>
                          setNotifications({ ...notifications, promoEmail: e.target.checked })
                        }
                        className="notif-switch-input"
                      />
                    </label>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==================================================== */}
            {/* TAB 2: ORDERS & RECEIPTS (UPGRADED)                  */}
            {/* ==================================================== */}
            {activeTab === "orders" && (
              <motion.div
                className="profile-pane-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="pane-header-row">
                  <div>
                    <h2 className="pane-title">Orders &amp; Tax Receipts</h2>
                    <p className="pane-subtitle">
                      Track live preparation, view past food orders and download official GST invoices
                    </p>
                  </div>
                  <div className="order-filter-pill-group">
                    <button
                      type="button"
                      className={`filter-pill ${orderFilter === "all" ? "active" : ""}`}
                      onClick={() => setOrderFilter("all")}
                    >
                      All ({orders.length})
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${orderFilter === "active" ? "active" : ""}`}
                      onClick={() => setOrderFilter("active")}
                    >
                      Live ({orders.filter((o) => o.status === "Preparing" || o.status === "On the way").length})
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${orderFilter === "delivered" ? "active" : ""}`}
                      onClick={() => setOrderFilter("delivered")}
                    >
                      Completed ({orders.filter((o) => o.status === "Delivered").length})
                    </button>
                  </div>
                </div>

                {/* Search Bar for Orders */}
                <div className="orders-search-bar-row">
                  <div className="orders-search-input-box">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search by restaurant name, dish, or order #ID..."
                      value={orderSearchQuery}
                      onChange={(e) => setOrderSearchQuery(e.target.value)}
                      className="search-input"
                    />
                    {orderSearchQuery && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        onClick={() => setOrderSearchQuery("")}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <span className="orders-count-indicator">
                    Showing {filteredOrders.length} order{filteredOrders.length !== 1 ? "s" : ""}
                  </span>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="orders-empty-state">
                    <Package size={52} className="empty-icon" />
                    <h3>No matching food orders found</h3>
                    <p>Craving something delicious? Order fresh meals from top Chennai kitchens.</p>
                    <Link to="/#menu" className="btn-primary-orange inline-btn">
                      <span>Explore Food Menu</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="orders-cards-stack">
                    {filteredOrders.map((ord) => {
                      const isActive = ord.status === "Preparing" || ord.status === "On the way";
                      return (
                        <div
                          key={ord.id}
                          className={`luxury-order-card ${isActive ? "is-live-active" : ""}`}
                        >
                          {/* Top Restaurant Bar */}
                          <div className="luxury-order-card-header">
                            <div className="order-rest-info-group">
                              <div className="order-rest-logo-frame">
                                <img
                                  src={ord.restaurant_image || "/checkout-thumb-biryani.png"}
                                  alt={ord.restaurant_name}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = "/food_1.png";
                                  }}
                                />
                              </div>
                              <div className="order-rest-text-meta">
                                <div className="rest-title-verified">
                                  <h3>{ord.restaurant_name}</h3>
                                  <span className="verified-store-tag">Verified Partner</span>
                                </div>
                                <span className="order-rest-sub">
                                  {ord.restaurant_address || "Chennai, Tamil Nadu"} •{" "}
                                  {new Date(ord.createdAt || Date.now()).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                            </div>

                            <div className="order-status-right-col">
                              <span
                                className={`order-status-pill ${
                                  ord.status === "Delivered"
                                    ? "delivered"
                                    : ord.status === "Preparing"
                                    ? "preparing"
                                    : "ontheway"
                                }`}
                              >
                                {ord.status === "Delivered" ? (
                                  <CheckCircle2 size={13} />
                                ) : ord.status === "Preparing" ? (
                                  <span className="pulsing-live-dot" />
                                ) : (
                                  <Truck size={13} />
                                )}
                                <span>{ord.status}</span>
                              </span>
                              <span className="order-receipt-id">#FH-{ord.id}</span>
                            </div>
                          </div>

                          {/* Live Tracking Progress Bar (If Active) */}
                          {isActive && (
                            <div className="live-order-tracking-strip">
                              <div className="live-strip-top">
                                <div className="live-eta-box">
                                  <Clock size={14} className="eta-icon" />
                                  <span>Estimated Delivery: <strong>{ord.estimated_delivery}</strong></span>
                                </div>
                                <span className="live-pulse-badge">LIVE TRACKING ACTIVE</span>
                              </div>

                              <div className="order-stepper-progress">
                                <div className="stepper-step completed">
                                  <span className="step-circle"><Check size={11} /></span>
                                  <small>Confirmed</small>
                                </div>
                                <div className="stepper-bar completed" />
                                <div className={`stepper-step ${ord.delivery_step >= 2 ? "active" : ""}`}>
                                  <span className="step-circle">2</span>
                                  <small>Cooking</small>
                                </div>
                                <div className={`stepper-bar ${ord.delivery_step >= 3 ? "completed" : ""}`} />
                                <div className={`stepper-step ${ord.delivery_step >= 3 ? "active" : ""}`}>
                                  <span className="step-circle">3</span>
                                  <small>On The Way</small>
                                </div>
                                <div className="stepper-bar" />
                                <div className="stepper-step">
                                  <span className="step-circle">4</span>
                                  <small>Delivered</small>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Ordered Food Items List */}
                          <div className="order-items-grid-box">
                            {(ord.items || []).map((it, idx) => (
                              <div key={idx} className="ordered-item-luxury-row">
                                <div className="item-veg-indicator">
                                  <span className={`veg-dot ${it.isVeg ? "veg" : "non-veg"}`} />
                                </div>
                                <div className="item-name-variant-block">
                                  <strong>{it.item_name}</strong>
                                  {it.variant && <small className="item-variant-label">{it.variant}</small>}
                                </div>
                                <span className="item-qty-pill">Qty: {it.quantity || 1}</span>
                                <span className="item-calc-price">
                                  ₹{((it.price || 0) * (it.quantity || 1)).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Destination & Payment Summary Row */}
                          <div className="order-delivery-payment-meta">
                            <div className="delivery-destination-mini">
                              <MapPin size={13} className="mini-pin" />
                              <span>Delivered to: <strong>{ord.delivery_address || "Home Address"}</strong></span>
                            </div>
                            <div className="payment-method-mini">
                              <CreditCard size={13} className="mini-card" />
                              <span>{ord.payment_method || "Online Card Payment"}</span>
                            </div>
                          </div>

                          {/* Card Footer with Total & Interactive Actions */}
                          <div className="luxury-order-card-footer">
                            <div className="order-total-paid-wrap">
                              <small>Total Amount Paid</small>
                              <strong className="final-paid-amount">
                                ₹{(ord.total_amount || 0).toFixed(2)}
                              </strong>
                            </div>

                            <div className="order-card-cta-group">
                              {isActive && (
                                <button
                                  type="button"
                                  className="btn-order-action track-live"
                                  onClick={() => setActiveTrackingOrder(ord)}
                                >
                                  <Navigation size={14} />
                                  <span>Track Live Rider</span>
                                </button>
                              )}

                              <button
                                type="button"
                                className="btn-order-action invoice"
                                onClick={() => setActiveInvoiceOrder(ord)}
                                title="View & Download Official GST Tax Invoice"
                              >
                                <Receipt size={14} />
                                <span>Tax Invoice</span>
                              </button>

                              <button
                                type="button"
                                className="btn-order-action review"
                                onClick={() => setActiveReviewOrder(ord)}
                                title="Rate food quality & delivery"
                              >
                                <Star size={14} />
                                <span>Rate Order</span>
                              </button>

                              <button
                                type="button"
                                className="btn-order-action reorder-orange"
                                onClick={() => handleReorder(ord)}
                              >
                                <RotateCcw size={14} />
                                <span>Reorder All</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* ==================================================== */}
            {/* TAB 3: DELIVERY ADDRESSES (UPGRADED)                 */}
            {/* ==================================================== */}
            {activeTab === "addresses" && (
              <motion.div
                className="profile-pane-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="pane-header-row">
                  <div>
                    <h2 className="pane-title">Delivery Addresses</h2>
                    <p className="pane-subtitle">
                      Manage home, corporate offices and favorite delivery locations for 1-click express checkout
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-primary-orange add-addr-btn"
                    onClick={() => {
                      setModalAddress({
                        id: null,
                        type: "Home",
                        receiver_name: currentUser?.name || "Arun Kumar",
                        address_line: "",
                        city: "Chennai",
                        pincode: "600017",
                        landmark: "",
                        phone: currentUser?.phone || "+91 98765 43210",
                        instructions: "Leave package at door",
                        isDefault: addresses.length === 0,
                      });
                      setShowAddressModal(true);
                    }}
                  >
                    <Plus size={16} />
                    <span>Add New Address</span>
                  </button>
                </div>

                <div className="luxury-address-grid">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`luxury-address-card ${addr.isDefault ? "is-default-card" : ""}`}
                    >
                      <div className="address-card-top-bar">
                        <div className="address-tag-pill-row">
                          <span className={`addr-type-pill ${addr.type.toLowerCase()}`}>
                            <MapPin size={12} />
                            <span>{addr.type || "Home"}</span>
                          </span>
                          {addr.isDefault && (
                            <span className="default-address-ribbon">
                              <CheckCircle size={12} />
                              <span>DEFAULT ADDRESS</span>
                            </span>
                          )}
                        </div>

                        <div className="address-action-icons-top">
                          <button
                            type="button"
                            className="addr-top-action-btn edit"
                            title="Edit Address"
                            onClick={() => {
                              setModalAddress(addr);
                              setShowAddressModal(true);
                            }}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="addr-top-action-btn delete"
                            title="Delete Address"
                            onClick={() => handleDeleteAddress(addr.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="address-receiver-box">
                        <strong className="receiver-name">{addr.receiver_name || currentUser?.name || "Customer"}</strong>
                        <span className="receiver-phone">
                          <Phone size={12} className="phone-icon" />
                          <span>{addr.phone || "+91 98765 43210"}</span>
                          <span className="wa-verified-pill" title="WhatsApp Updates Enabled">WA ✓</span>
                        </span>
                      </div>

                      <p className="address-street-body">{addr.address_line}</p>

                      {addr.landmark && (
                        <div className="address-landmark-chip">
                          <Compass size={12} className="compass-icon" />
                          <span>Landmark: <strong>{addr.landmark}</strong></span>
                        </div>
                      )}

                      {addr.instructions && (
                        <div className="address-instructions-strip">
                          <Bell size={12} className="bell-mini" />
                          <span>{addr.instructions}</span>
                        </div>
                      )}

                      <div className="address-card-bottom-actions">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            className="btn-set-default-pill"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                          >
                            <span>Set as Default</span>
                          </button>
                        ) : (
                          <span className="active-selected-tag">
                            <Check size={13} /> Active for Checkout
                          </span>
                        )}

                        <button
                          type="button"
                          className="btn-deliver-here"
                          onClick={() => {
                            handleSetDefaultAddress(addr.id);
                            showToast(`Delivery destination set to ${addr.type}!`);
                            navigate("/order");
                          }}
                        >
                          <span>Deliver Here →</span>
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Add New Address Ghost Card */}
                  <div
                    className="add-new-address-ghost-card"
                    onClick={() => {
                      setModalAddress({
                        id: null,
                        type: "Home",
                        receiver_name: currentUser?.name || "Arun Kumar",
                        address_line: "",
                        city: "Chennai",
                        pincode: "600017",
                        landmark: "",
                        phone: currentUser?.phone || "+91 98765 43210",
                        instructions: "Leave package at door",
                        isDefault: false,
                      });
                      setShowAddressModal(true);
                    }}
                  >
                    <div className="ghost-card-content">
                      <div className="plus-circle-icon">
                        <Plus size={24} />
                      </div>
                      <strong>Add Another Address</strong>
                      <small>Home, Office, Hostel or Friends</small>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==================================================== */}
            {/* TAB 4: WALLET & COUPONS (UPGRADED)                   */}
            {/* ==================================================== */}
            {activeTab === "wallet" && (
              <motion.div
                className="profile-pane-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="pane-header-row">
                  <div>
                    <h2 className="pane-title">FoodHub Wallet &amp; Exclusive Coupons</h2>
                    <p className="pane-subtitle">
                      Zero-fee instant 1-tap checkout credits, cashback ledger &amp; coupon voucher discounts
                    </p>
                  </div>
                </div>

                {/* Luxury Wallet Card & Quick Top-Up Banner */}
                <div className="wallet-luxury-showcase-container">
                  {/* Black & Gold Obsidian VIP Card */}
                  <div className="obsidian-wallet-card">
                    <div className="obsidian-card-top">
                      <div className="obsidian-brand">
                        <span className="foodhub-text">Food<span className="orange">Hub</span></span>
                        <span className="wallet-badge-gold">VIP CASH</span>
                      </div>
                      <Crown size={22} className="gold-crown-icon" />
                    </div>

                    <div className="obsidian-chip-row">
                      {/* Metallic Contactless Chip SVG */}
                      <svg width="44" height="34" viewBox="0 0 44 34" className="gold-card-chip">
                        <rect width="44" height="34" rx="6" fill="#D4AF37" />
                        <rect x="2" y="2" width="40" height="30" rx="4" fill="#E6CA65" />
                        <line x1="2" y1="17" x2="42" y2="17" stroke="#996515" strokeWidth="1.5" />
                        <line x1="22" y1="2" x2="22" y2="32" stroke="#996515" strokeWidth="1.5" />
                        <rect x="14" y="10" width="16" height="14" rx="2" fill="#D4AF37" stroke="#996515" strokeWidth="1.2" />
                      </svg>
                      <span className="contactless-symbol">))))</span>
                    </div>

                    <div className="obsidian-balance-display">
                      <small>TOTAL AVAILABLE BALANCE</small>
                      <h3 className="balance-amount">₹{walletBalance.toFixed(2)}</h3>
                    </div>

                    <div className="obsidian-card-bottom">
                      <div>
                        <small className="cardholder-label">CARDHOLDER</small>
                        <strong className="cardholder-name">
                          {(currentUser?.name || "ARUN KUMAR").toUpperCase()}
                        </strong>
                      </div>
                      <div className="one-tap-status">
                        <span className="dot-green" />
                        <span>1-Click Pay Active</span>
                      </div>
                    </div>
                  </div>

                  {/* Wallet Quick Actions & Preset Top-Up */}
                  <div className="wallet-actions-column">
                    <div className="topup-action-box">
                      <div className="topup-header">
                        <h4>Top-Up Wallet Balance</h4>
                        <span className="cashback-perk-badge">GET UP TO ₹80 EXTRA</span>
                      </div>
                      <p className="topup-desc">
                        Enjoy lightning-fast order checkout without OTP or bank delays. Instant refunds guaranteed.
                      </p>

                      <div className="topup-chips-grid">
                        <button
                          type="button"
                          className="btn-topup-tier"
                          onClick={() => handleProcessTopUp(200)}
                        >
                          <span className="tier-amount">+₹200</span>
                          <small className="tier-bonus">+₹10 Extra</small>
                        </button>
                        <button
                          type="button"
                          className="btn-topup-tier highlight"
                          onClick={() => handleProcessTopUp(500)}
                        >
                          <span className="tier-amount">+₹500</span>
                          <small className="tier-bonus">+₹30 Extra</small>
                        </button>
                        <button
                          type="button"
                          className="btn-topup-tier"
                          onClick={() => handleProcessTopUp(1000)}
                        >
                          <span className="tier-amount">+₹1,000</span>
                          <small className="tier-bonus">+₹80 Extra</small>
                        </button>
                      </div>

                      <div className="custom-topup-input-row">
                        <div className="rupee-input-box">
                          <span className="currency-symbol">₹</span>
                          <input
                            type="number"
                            min="50"
                            max="20000"
                            value={customTopUpAmount}
                            onChange={(e) => setCustomTopUpAmount(Number(e.target.value))}
                            className="amount-input"
                          />
                        </div>
                        <button
                          type="button"
                          className="btn-custom-topup-submit"
                          onClick={() => handleProcessTopUp(customTopUpAmount)}
                        >
                          <span>Add to Wallet</span>
                        </button>
                      </div>
                    </div>

                    {/* Refer & Earn Card */}
                    <div className="refer-earn-banner-card">
                      <div className="refer-icon-circle">
                        <Sparkles size={20} className="sparkle-gold" />
                      </div>
                      <div className="refer-text-block">
                        <strong>Refer Friends &amp; Earn ₹150</strong>
                        <p>Share code <strong>FOODIE150</strong> with friends to get ₹150 wallet credits.</p>
                      </div>
                      <button
                        type="button"
                        className="btn-copy-referral-code"
                        onClick={() => handleCopyCode("FOODIE150")}
                      >
                        <Copy size={13} />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section: Available Coupons */}
                <div className="pane-section-divider" />
                <div className="coupons-section-header-row">
                  <div>
                    <h3 className="section-sub-title">Available Coupons &amp; Vouchers</h3>
                    <p className="pane-subtitle">Click copy to apply discount directly at checkout</p>
                  </div>
                </div>

                <div className="luxury-coupons-grid">
                  {coupons.map((c, i) => (
                    <div key={i} className="luxury-coupon-ticket">
                      <div className="coupon-left-ticket-stub" style={{ background: c.gradient }}>
                        <span className="ticket-badge-pill">{c.badge}</span>
                        <strong className="ticket-discount-val">{c.discount}</strong>
                        <span className="ticket-stub-hint">{c.category}</span>
                      </div>

                      <div className="ticket-perforated-divider">
                        <span className="perforation-notch top" />
                        <div className="perforation-line" />
                        <span className="perforation-notch bottom" />
                      </div>

                      <div className="coupon-right-content-body">
                        <div className="coupon-title-code-row">
                          <h4 className="coupon-deal-title">{c.title}</h4>
                          <span className="coupon-dashed-code">{c.code}</span>
                        </div>
                        <p className="coupon-deal-desc">{c.desc}</p>
                        <div className="coupon-deal-footer">
                          <span className="coupon-expiry-note">
                            <Clock size={12} /> {c.expires}
                          </span>
                          <button
                            type="button"
                            className="btn-apply-copy-coupon"
                            onClick={() => handleCopyCode(c.code)}
                          >
                            <Copy size={13} />
                            <span>Copy Code</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Section: Wallet Transaction History Ledger */}
                <div className="pane-section-divider" />
                <div className="pane-sub-section">
                  <h3 className="section-sub-title">Recent Wallet Transactions</h3>
                  <p className="pane-subtitle">Complete ledger of added credits, cashback and debits</p>

                  <div className="wallet-transactions-ledger">
                    {walletTransactions.map((tx) => (
                      <div key={tx.id} className="wallet-transaction-row">
                        <div className="txn-icon-circle" style={{ background: tx.type === "credit" ? "#ECFDF5" : "#FEF2F2" }}>
                          {tx.type === "credit" ? (
                            <ArrowRight size={16} color="#059669" className="rotate-225" />
                          ) : (
                            <ArrowRight size={16} color="#DC2626" className="rotate-45" />
                          )}
                        </div>
                        <div className="txn-title-meta">
                          <strong>{tx.title}</strong>
                          <small>{tx.category} • {tx.date} • {tx.id}</small>
                        </div>
                        <div className="txn-amount-status">
                          <strong className={tx.type === "credit" ? "credit-amount" : "debit-amount"}>
                            {tx.type === "credit" ? "+" : "-"}₹{tx.amount.toFixed(2)}
                          </strong>
                          <span className="txn-status-badge">{tx.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==================================================== */}
            {/* TAB 5: FAVORITE DISHES (UPGRADED)                    */}
            {/* ==================================================== */}
            {activeTab === "favorites" && (
              <motion.div
                className="profile-pane-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="pane-header-row">
                  <div>
                    <h2 className="pane-title">Favorite Dishes &amp; Cuisines</h2>
                    <p className="pane-subtitle">
                      Your curated personal menu of dishes you love, ready for instant 1-click reorder
                    </p>
                  </div>
                  <div className="order-filter-pill-group">
                    {["all", "Biryani", "Salads", "Curries", "Beverages"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`filter-pill ${favoriteCategory === cat ? "active" : ""}`}
                        onClick={() => setFavoriteCategory(cat)}
                      >
                        {cat === "all" ? "All Dishes" : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search Favorites Bar */}
                <div className="favorites-search-bar-row">
                  <div className="orders-search-input-box">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search favorite dishes by name or restaurant..."
                      value={favoritesSearchQuery}
                      onChange={(e) => setFavoritesSearchQuery(e.target.value)}
                      className="search-input"
                    />
                    {favoritesSearchQuery && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        onClick={() => setFavoritesSearchQuery("")}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <span className="orders-count-indicator">
                    {filteredFavorites.length} saved dish{filteredFavorites.length !== 1 ? "es" : ""}
                  </span>
                </div>

                {filteredFavorites.length === 0 ? (
                  <div className="orders-empty-state">
                    <UtensilsCrossed size={52} className="empty-icon" />
                    <h3>No favorite dishes in this category</h3>
                    <p>Explore Chennai's most loved restaurants and tap the heart icon to save dishes.</p>
                    <Link to="/#menu" className="btn-primary-orange inline-btn">
                      <span>Browse Menu Items</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="luxury-favorites-culinary-grid">
                    {filteredFavorites.map((dish) => (
                      <div key={dish.id} className="luxury-favorite-food-card">
                        <div className="food-card-image-wrapper">
                          <img
                            src={dish.image}
                            alt={dish.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "/food_1.png";
                            }}
                          />
                          <button
                            type="button"
                            className="fav-heart-toggle-btn active"
                            title="Remove from favorites"
                            onClick={() => handleToggleFavorite(dish)}
                          >
                            <Heart size={16} fill="#EF4444" color="#EF4444" />
                          </button>
                          <span className={`veg-nonveg-badge-pill ${dish.isVeg ? "veg" : "non-veg"}`}>
                            <span className="badge-dot" />
                            <span>{dish.isVeg ? "Pure Veg" : "Non-Veg"}</span>
                          </span>
                        </div>

                        <div className="food-card-body-content">
                          <div className="food-restaurant-rating-row">
                            <span className="food-restaurant-name">{dish.restaurant}</span>
                            <span className="food-rating-pill">
                              <Star size={12} fill="#F59E0B" color="#F59E0B" />
                              <span>{dish.rating} ({dish.reviewCount})</span>
                            </span>
                          </div>

                          <h3 className="food-dish-title">{dish.name}</h3>
                          <p className="food-dish-desc">{dish.description}</p>

                          <div className="food-spice-meta">
                            <Sparkles size={12} className="sparkle-mini" />
                            <span>Spice Profile: <strong>{dish.spice}</strong></span>
                          </div>

                          <div className="food-card-price-action-footer">
                            <div className="food-pricing-display">
                              <span className="current-price">₹{dish.price}</span>
                              {dish.originalPrice && (
                                <span className="original-price">₹{dish.originalPrice}</span>
                              )}
                            </div>

                            <button
                              type="button"
                              className="btn-add-food-cart"
                              onClick={() => {
                                const found = (food_list || []).find((f) => f.name === dish.name);
                                const id = found ? found.id : "1";
                                addToCart(id);
                                showToast(`Added "${dish.name}" to your shopping basket!`);
                              }}
                            >
                              <Plus size={14} />
                              <span>Add to Basket</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* ========================================================= */}
      {/* 1. TAX INVOICE MODAL                                      */}
      {/* ========================================================= */}
      <TaxInvoiceModal
        isOpen={Boolean(activeInvoiceOrder)}
        onClose={() => setActiveInvoiceOrder(null)}
        invoice={activeInvoiceOrder}
        currentUser={currentUser}
        onOpenThermalPrinter={(inv) => {
          setActiveInvoiceOrder(null);
          setThermalPrinterOrder(inv);
        }}
      />

      {/* ========================================================= */}
      {/* 2. LIVE ORDER TRACKING MODAL                              */}
      {/* ========================================================= */}
      <AnimatePresence>
        {activeTrackingOrder && (
          <div
            className="profile-modal-overlay"
            onClick={() => setActiveTrackingOrder(null)}
          >
            <motion.div
              className="tracking-modal-card"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              <div className="modal-header-row">
                <div>
                  <h3 className="modal-title">Live Delivery Tracking</h3>
                  <p className="modal-subtitle">
                    Order #FH-{activeTrackingOrder.id} • {activeTrackingOrder.restaurant_name}
                  </p>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setActiveTrackingOrder(null)}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Simulated Live Route Map View */}
              <div className="simulated-map-display">
                <div className="map-route-graphic">
                  <div className="map-pin-point store" title="Restaurant">
                    <UtensilsCrossed size={16} />
                    <span>{activeTrackingOrder.restaurant_name}</span>
                  </div>
                  <div className="map-delivery-rider-beacon">
                    <Truck size={20} className="rider-moving-icon" />
                    <span className="rider-pulse" />
                  </div>
                  <div className="map-pin-point home" title="Your Delivery Address">
                    <MapPin size={16} />
                    <span>Your Location</span>
                  </div>
                </div>
                <div className="map-floating-eta-pill">
                  <Clock size={14} />
                  <span>Arriving in <strong>{activeTrackingOrder.estimated_delivery}</strong></span>
                </div>
              </div>

              {/* Rider Contact Card */}
              {activeTrackingOrder.rider && (
                <div className="rider-profile-contact-card">
                  <div className="rider-avatar-circle">
                    <User size={22} color="#ffffff" />
                  </div>
                  <div className="rider-meta-text">
                    <div className="rider-name-rating">
                      <strong>{activeTrackingOrder.rider.name}</strong>
                      <span className="rider-star-badge">
                        <Star size={11} fill="#F59E0B" color="#F59E0B" />
                        <span>{activeTrackingOrder.rider.rating}</span>
                      </span>
                    </div>
                    <small>{activeTrackingOrder.rider.vehicle}</small>
                  </div>
                  <a
                    href={`tel:${activeTrackingOrder.rider.phone}`}
                    className="btn-call-rider"
                    onClick={(e) => {
                      e.preventDefault();
                      showToast(`Calling rider at ${activeTrackingOrder.rider.phone}...`);
                    }}
                  >
                    <Phone size={14} />
                    <span>Call Rider</span>
                  </a>
                </div>
              )}

              <div className="tracking-modal-footer">
                <button
                  type="button"
                  className="btn-primary-orange full-width"
                  onClick={() => {
                    setActiveTrackingOrder(null);
                    navigate("/tracking");
                  }}
                >
                  <span>Open Full Screen Live Tracker</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 3. RATE & REVIEW MODAL                                    */}
      {/* ========================================================= */}
      <AnimatePresence>
        {activeReviewOrder && (
          <div
            className="profile-modal-overlay"
            onClick={() => setActiveReviewOrder(null)}
          >
            <motion.div
              className="rating-modal-card"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              <div className="modal-header-row">
                <div>
                  <h3 className="modal-title">Rate Your Food Experience</h3>
                  <p className="modal-subtitle">{activeReviewOrder.restaurant_name}</p>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setActiveReviewOrder(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="star-rating-selector-row">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`star-select-btn ${s <= reviewStars ? "active" : ""}`}
                    onClick={() => setReviewStars(s)}
                  >
                    <Star
                      size={28}
                      fill={s <= reviewStars ? "#F59E0B" : "none"}
                      color={s <= reviewStars ? "#F59E0B" : "#CBD5E1"}
                    />
                  </button>
                ))}
              </div>
              <p className="star-rating-caption">
                {reviewStars === 5
                  ? "Outstanding! Delicious food & perfect packaging."
                  : reviewStars === 4
                  ? "Very Good! Enjoyed the meal."
                  : reviewStars === 3
                  ? "Average experience."
                  : "Needs improvement."}
              </p>

              <div className="form-field-group">
                <label className="field-label">Write your feedback (optional)</label>
                <textarea
                  rows="3"
                  placeholder="Tell us what you loved about the food, taste, or rider delivery..."
                  value={reviewFeedbackText}
                  onChange={(e) => setReviewFeedbackText(e.target.value)}
                  className="field-textarea"
                />
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-cancel-modal"
                  onClick={() => setActiveReviewOrder(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary-orange"
                  onClick={() => {
                    showToast(`Thank you! Your ${reviewStars}★ review has been submitted.`);
                    setActiveReviewOrder(null);
                    setReviewFeedbackText("");
                  }}
                >
                  <span>Submit Review</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 4. ADDRESS MODAL                                          */}
      {/* ========================================================= */}
      {showAddressModal && (
        <div
          className="profile-modal-overlay"
          onClick={() => setShowAddressModal(false)}
        >
          <div
            className="profile-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header-row">
              <div>
                <h3 className="modal-title">
                  {modalAddress.id ? "Edit Delivery Address" : "Add New Delivery Address"}
                </h3>
                <p className="modal-subtitle">Save address for quick delivery on your orders</p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddressModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="address-modal-form">
              <div className="form-field-group">
                <label className="field-label">Address Tag / Type</label>
                <div className="addr-tag-choices">
                  {["Home", "Work", "Other"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`tag-choice-pill ${
                        modalAddress.type === t ? "active" : ""
                      }`}
                      onClick={() => setModalAddress({ ...modalAddress, type: t })}
                    >
                      {t === "Home" ? "🏡 Home" : t === "Work" ? "🏢 Work" : "📍 Other"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-fields-grid">
                <div className="form-field-group">
                  <label className="field-label">Receiver Name</label>
                  <input
                    type="text"
                    value={modalAddress.receiver_name}
                    onChange={(e) =>
                      setModalAddress({ ...modalAddress, receiver_name: e.target.value })
                    }
                    required
                    className="field-input-plain"
                  />
                </div>

                <div className="form-field-group">
                  <label className="field-label">Contact Phone</label>
                  <input
                    type="tel"
                    value={modalAddress.phone}
                    onChange={(e) =>
                      setModalAddress({ ...modalAddress, phone: e.target.value })
                    }
                    required
                    className="field-input-plain"
                  />
                </div>
              </div>

              <div className="form-field-group">
                <label className="field-label">Complete Street Address</label>
                <textarea
                  rows="3"
                  placeholder="Door / Flat No., Apartment / Building Name, Street, Area, City"
                  value={modalAddress.address_line}
                  onChange={(e) =>
                    setModalAddress({ ...modalAddress, address_line: e.target.value })
                  }
                  required
                  className="field-textarea"
                />
              </div>

              <div className="form-fields-grid">
                <div className="form-field-group">
                  <label className="field-label">Nearby Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="E.g. Near Panagal Park / Metro Station"
                    value={modalAddress.landmark}
                    onChange={(e) =>
                      setModalAddress({ ...modalAddress, landmark: e.target.value })
                    }
                    className="field-input-plain"
                  />
                </div>

                <div className="form-field-group">
                  <label className="field-label">Pincode</label>
                  <input
                    type="text"
                    placeholder="600017"
                    value={modalAddress.pincode}
                    onChange={(e) =>
                      setModalAddress({ ...modalAddress, pincode: e.target.value })
                    }
                    className="field-input-plain"
                  />
                </div>
              </div>

              <div className="form-field-group">
                <label className="field-label">Delivery Instructions</label>
                <div className="instruction-preset-chips">
                  {[
                    "Leave at door",
                    "Ring bell twice",
                    "Do not call",
                    "Hand over to security",
                  ].map((inst) => (
                    <button
                      key={inst}
                      type="button"
                      className={`preset-chip ${modalAddress.instructions === inst ? "active" : ""}`}
                      onClick={() => setModalAddress({ ...modalAddress, instructions: inst })}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
              </div>

              <label className="default-checkbox-row">
                <input
                  type="checkbox"
                  checked={modalAddress.isDefault}
                  onChange={(e) =>
                    setModalAddress({ ...modalAddress, isDefault: e.target.checked })
                  }
                />
                <span>Set as default delivery address</span>
              </label>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-cancel-modal"
                  onClick={() => setShowAddressModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-orange">
                  <span>Save Address</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. AVATAR SELECTION MODAL                                 */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showAvatarModal && (
          <div
            className="profile-modal-overlay"
            onClick={() => setShowAvatarModal(false)}
          >
            <motion.div
              className="avatar-picker-modal-card"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              <div className="modal-header-row">
                <div>
                  <h3 className="modal-title">Choose Profile Avatar</h3>
                  <p className="modal-subtitle">
                    Select your preferred profile image for Men or Female
                  </p>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setShowAvatarModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="avatar-collections-wrap">
                {/* Men Avatars Collection */}
                <div className="avatar-gender-section">
                  <div className="section-title-badge male">
                    <span>👨 Men Avatars</span>
                  </div>
                  <div className="avatar-cards-grid">
                    {AVATAR_OPTIONS.filter((a) => a.gender === "Male").map((opt) => {
                      const isSelected =
                        currentUser?.avatar === opt.src ||
                        (!currentUser?.avatar &&
                          opt.id === "male-vector" &&
                          currentUser?.gender !== "Female");
                      return (
                        <div
                          key={opt.id}
                          className={`avatar-choice-card ${isSelected ? "selected" : ""}`}
                          onClick={() => handleSelectAvatar(opt)}
                        >
                          <div className="avatar-choice-img-box">
                            <img
                              src={opt.src}
                              alt={opt.label}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = opt.fallback;
                              }}
                            />
                            {isSelected && (
                              <span className="avatar-check-badge">
                                <Check size={12} />
                              </span>
                            )}
                          </div>
                          <div className="avatar-choice-meta">
                            <strong>{opt.label}</strong>
                            <span className="type-badge">{opt.type}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Female Avatars Collection */}
                <div className="avatar-gender-section">
                  <div className="section-title-badge female">
                    <span>👩 Female Avatars</span>
                  </div>
                  <div className="avatar-cards-grid">
                    {AVATAR_OPTIONS.filter((a) => a.gender === "Female").map((opt) => {
                      const isSelected =
                        currentUser?.avatar === opt.src ||
                        (!currentUser?.avatar &&
                          opt.id === "female-vector" &&
                          currentUser?.gender === "Female");
                      return (
                        <div
                          key={opt.id}
                          className={`avatar-choice-card ${isSelected ? "selected" : ""}`}
                          onClick={() => handleSelectAvatar(opt)}
                        >
                          <div className="avatar-choice-img-box">
                            <img
                              src={opt.src}
                              alt={opt.label}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = opt.fallback;
                              }}
                            />
                            {isSelected && (
                              <span className="avatar-check-badge">
                                <Check size={12} />
                              </span>
                            )}
                          </div>
                          <div className="avatar-choice-meta">
                            <strong>{opt.label}</strong>
                            <span className="type-badge">{opt.type}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="avatar-modal-footer">
                <span className="modal-footer-hint">
                  Your chosen avatar will sync across your profile, top navigation, and checkout page.
                </span>
                <button
                  type="button"
                  className="btn-cancel-modal"
                  onClick={() => setShowAvatarModal(false)}
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* REALISTIC THERMAL RECEIPT PRINTER MICRO-INTERACTION       */}
      {/* ========================================================= */}
      <ReceiptPrinterModal
        isOpen={Boolean(thermalPrinterOrder)}
        onClose={() => setThermalPrinterOrder(null)}
        order={thermalPrinterOrder}
        autoStart={true}
      />
    </div>
  );
};

export default ProfilePage;
