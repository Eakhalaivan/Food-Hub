require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const sequelize = require("./config/database");

const Category = require("./models/Category");
const SubCategory = require("./models/SubCategory");
const Item = require("./models/item");
const Order = require("./models/Order");
const OrderItem = require("./models/OrderItem");

// User model
const User = require("./models/User");

// Routes
const categoryRoutes = require("./routes/Categoryroutes");
const subCategoryRoutes = require("./routes/Subcategoryroutes");
const itemRoutes = require("./routes/itemroutes");
const orderRoutes = require("./routes/orderroutes");
const userRoutes = require("./routes/userRoutes");

// Tomato App Server
const app = express();

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// Uploaded images
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ==========================================
// HOME
// ==========================================

app.get("/", (req, res) => {
  res.json({
    message: "Tomato Food App Backend Running",
  });
});

// ==========================================
// ROUTES
// ==========================================

app.use("/api/categories", categoryRoutes);

app.use("/api/subcategories", subCategoryRoutes);

app.use("/api/items", itemRoutes);

app.use("/api/orders", orderRoutes);

// USER / AUTH ROUTES
app.use("/api/users", userRoutes);

// ==========================================
// CATEGORY RELATIONSHIP
// ==========================================

Category.hasMany(SubCategory, {
  foreignKey: "category_id",
  onDelete: "CASCADE",
});

SubCategory.belongsTo(Category, {
  foreignKey: "category_id",
});

// ==========================================
// ITEM RELATIONSHIPS
// ==========================================

Category.hasMany(Item, {
  foreignKey: "category_id",
  onDelete: "CASCADE",
});

Item.belongsTo(Category, {
  foreignKey: "category_id",
});

SubCategory.hasMany(Item, {
  foreignKey: "sub_category_id",
  onDelete: "CASCADE",
});

Item.belongsTo(SubCategory, {
  foreignKey: "sub_category_id",
});

// ==========================================
// ORDER RELATIONSHIP
// ==========================================

Order.hasMany(OrderItem, {
  foreignKey: "order_id",
  as: "orderItems",
  onDelete: "CASCADE",
});

OrderItem.belongsTo(Order, {
  foreignKey: "order_id",
  as: "order",
});

// ==========================================
// DATABASE
// ==========================================

const mysql = require("mysql2/promise");

async function startServer() {
  try {
    const dbHost = process.env.DB_HOST || "localhost";
    const dbUser = process.env.DB_USER || "root";
    const dbPassword = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : "";
    const dbName = process.env.DB_NAME || "tomato";

    // Auto-create database if it doesn't exist yet
    const connection = await mysql.createConnection({
      host: dbHost,
      user: dbUser,
      password: dbPassword,
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();

    await sequelize.authenticate();
    console.log("Database connected successfully");

    await sequelize.sync();
    console.log("Tables synced successfully");

    // Automatically seed initial data if database is empty
    const seedDatabase = require("./seedData");
    await seedDatabase();

    app.listen(4000, () => {
      console.log("Server running on http://localhost:4000");
    });
  } catch (error) {
    console.log("Database connection error:");
    console.log(error);
  }
}

startServer();
// Reload routes: 2026-09-23T13:24

