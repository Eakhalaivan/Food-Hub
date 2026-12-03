import express from "express";
import http from "http";
import cors from "cors";
import path from "path";
import { config } from "./config";
import { initDatabase } from "./database";
import { startBackgroundJobs } from "./jobs";
import { errorHandler } from "./middleware/errorHandler";
import { realtimeService } from "./sockets";

// Modules
import authRoutes from "./modules/auth";
import userRoutes from "./modules/users";
import restaurantRoutes from "./modules/restaurants";
import branchRoutes from "./modules/branches";
import menuRoutes, { itemsRouter, categoriesRouter, subcategoriesRouter } from "./modules/menus";
import cartRoutes from "./modules/carts";
import orderRoutes from "./modules/orders";
import paymentRoutes from "./modules/payments";
import deliveryRoutes from "./modules/deliveries";
import trackingRoutes from "./modules/tracking";
import promotionRoutes from "./modules/promotions";
import reviewRoutes from "./modules/reviews";
import notificationRoutes from "./modules/notifications";
import financeRoutes from "./modules/finance";
import supportRoutes from "./modules/support";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// System Health
app.get("/", (_req, res) => {
  res.json({
    status: "online",
    platform: "FoodHub Enterprise Platform",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Domain Modular Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/menus", menuRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/support", supportRoutes);

// Legacy route aliases for 100% backward compatibility
app.use("/api/categories", categoriesRouter);
app.use("/api/subcategories", subcategoriesRouter);
app.use("/api/items", itemsRouter);
app.post("/api/users/login", (req, _res, next) => { req.url = "/login"; next(); }, authRoutes);
app.post("/api/users/register", (req, _res, next) => { req.url = "/register"; next(); }, authRoutes);

// Global Error Handler
app.use(errorHandler);

// Start Server
async function startServer() {
  try {
    await initDatabase();
    startBackgroundJobs();

    const server = http.createServer(app);
    realtimeService.init(server);

    server.listen(config.port, () => {
      console.log(`🚀 FoodHub Backend running with Socket.IO on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

export default app;
