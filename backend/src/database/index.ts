import { Sequelize, DataTypes, Model } from "sequelize";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { config } from "../config";

export const sequelize = new Sequelize(
  config.db.name,
  config.db.user,
  config.db.password,
  {
    host: config.db.host,
    port: config.db.port,
    dialect: "mysql",
    logging: false,
  }
);

// ==========================================
// MODELS
// ==========================================

// 1. User
export class User extends Model {
  declare id: number;
  declare name: string;
  declare email: string;
  declare phone: string;
  declare password: string;
  declare role: "customer" | "restaurant" | "delivery" | "admin";
  declare avatar?: string;
  declare address?: string;
  declare city?: string;
  declare state?: string;
  declare pincode?: string;
  declare wallet_balance: number;
  declare is_online?: boolean;
  declare is_available?: boolean;
  declare current_lat?: number;
  declare current_lng?: number;
  declare active_orders_count?: number;
  declare reset_password_token?: string;
  declare reset_password_expires?: Date;
  declare verification_otp?: string;
  declare is_verified?: boolean;
  declare loyalty_points?: number;
  declare addresses?: UserAddress[];
}
User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    password: { type: DataTypes.STRING(255), allowNull: false },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "customer",
    },
    avatar: { type: DataTypes.STRING(500), allowNull: true },
    address: { type: DataTypes.STRING(255), allowNull: true },
    city: { type: DataTypes.STRING(100), allowNull: true },
    state: { type: DataTypes.STRING(100), allowNull: true },
    pincode: { type: DataTypes.STRING(10), allowNull: true },
    wallet_balance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    is_online: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_available: { type: DataTypes.BOOLEAN, defaultValue: true },
    current_lat: { type: DataTypes.DECIMAL(10, 7), defaultValue: 12.9716 },
    current_lng: { type: DataTypes.DECIMAL(10, 7), defaultValue: 77.5946 },
    active_orders_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    reset_password_token: { type: DataTypes.STRING(100), allowNull: true },
    reset_password_expires: { type: DataTypes.DATE, allowNull: true },
    verification_otp: { type: DataTypes.STRING(10), allowNull: true },
    is_verified: { type: DataTypes.BOOLEAN, defaultValue: true },
    loyalty_points: { type: DataTypes.INTEGER, defaultValue: 150 },
  },
  { sequelize, tableName: "Users", timestamps: true }
);

// 2. Restaurant
export class Restaurant extends Model {
  declare id: number;
  declare owner_id?: number;
  declare name: string;
  declare slug: string;
  declare description?: string;
  declare cuisine: string;
  declare rating: number;
  declare review_count: number;
  declare avg_delivery_time: number;
  declare min_order: number;
  declare banner_image: string;
  declare logo: string;
  declare commission_rate: number;
  declare is_active: boolean;
  declare is_featured: boolean;
}
Restaurant.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    owner_id: { type: DataTypes.INTEGER, allowNull: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    cuisine: { type: DataTypes.STRING(100), allowNull: false },
    rating: { type: DataTypes.DECIMAL(3, 1), defaultValue: 4.5 },
    review_count: { type: DataTypes.INTEGER, defaultValue: 25 },
    avg_delivery_time: { type: DataTypes.INTEGER, defaultValue: 30 },
    min_order: { type: DataTypes.DECIMAL(10, 2), defaultValue: 99 },
    banner_image: { type: DataTypes.STRING(500), allowNull: true },
    logo: { type: DataTypes.STRING(500), allowNull: true },
    commission_rate: { type: DataTypes.DECIMAL(5, 2), defaultValue: 15.0 },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_featured: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { sequelize, tableName: "Restaurants", timestamps: true }
);

// 3. Branch
export class Branch extends Model {
  declare id: number;
  declare restaurant_id: number;
  declare name: string;
  declare address: string;
  declare city: string;
  declare state: string;
  declare pincode: string;
  declare phone: string;
  declare lat: number;
  declare lng: number;
  declare is_open: boolean;
}
Branch.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    restaurant_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(150), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: false },
    city: { type: DataTypes.STRING(100), allowNull: false },
    state: { type: DataTypes.STRING(100), allowNull: false },
    pincode: { type: DataTypes.STRING(20), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    lat: { type: DataTypes.DECIMAL(10, 7), defaultValue: 12.9716 },
    lng: { type: DataTypes.DECIMAL(10, 7), defaultValue: 77.5946 },
    is_open: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { sequelize, tableName: "Branches", timestamps: true }
);

// 4. Category
export class Category extends Model {
  declare id: number;
  declare name: string;
  declare sort_order: number;
  declare image?: string;
}
Category.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    image: { type: DataTypes.STRING(500), allowNull: true },
  },
  { sequelize, tableName: "Categories", timestamps: false }
);

// 5. SubCategory
export class SubCategory extends Model {
  declare id: number;
  declare category_id: number;
  declare name: string;
  declare sort_order: number;
}
SubCategory.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(150), allowNull: false },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 1 },
  },
  { sequelize, tableName: "sub_categories", timestamps: false }
);

// 6. Item (MenuItem)
export class Item extends Model {
  declare id: number;
  declare restaurant_id?: number;
  declare branch_id?: number;
  declare category_id: number;
  declare sub_category_id: number;
  declare restaurant_name: string;
  declare name: string;
  declare price: number;
  declare description: string;
  declare image: string;
  declare images: string[] | any;
  declare stock_quantity: number;
  declare availability: boolean;
  declare preparation_time: number;
  declare food_type: string;
  declare spice_level: string;
  declare calories: number;
  declare serves: number;
  declare is_popular: boolean;
  declare is_featured: boolean;
  declare sort_order: number;
}
Item.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    restaurant_id: { type: DataTypes.INTEGER, allowNull: true },
    branch_id: { type: DataTypes.INTEGER, allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    sub_category_id: { type: DataTypes.INTEGER, allowNull: false },
    restaurant_name: { type: DataTypes.STRING(150), defaultValue: "FoodHub Restaurant" },
    name: { type: DataTypes.STRING(150), allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    image: { type: DataTypes.STRING(500), allowNull: true },
    images: { type: DataTypes.JSON, defaultValue: [] },
    stock_quantity: { type: DataTypes.INTEGER, defaultValue: 50 },
    availability: { type: DataTypes.BOOLEAN, defaultValue: true },
    preparation_time: { type: DataTypes.INTEGER, defaultValue: 20 },
    food_type: { type: DataTypes.STRING(50), defaultValue: "VEG" },
    spice_level: { type: DataTypes.STRING(50), defaultValue: "MEDIUM" },
    calories: { type: DataTypes.INTEGER, defaultValue: 250 },
    serves: { type: DataTypes.INTEGER, defaultValue: 1 },
    is_popular: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_featured: { type: DataTypes.BOOLEAN, defaultValue: false },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, tableName: "Items", timestamps: false }
);

// 7. Order
export class Order extends Model {
  declare id: number;
  declare order_number?: string;
  declare customer_id?: number;
  declare restaurant_id?: number;
  declare branch_id?: number;
  declare first_name: string;
  declare last_name: string;
  declare email: string;
  declare phone: string;
  declare address: string;
  declare city: string;
  declare state: string;
  declare pincode: string;
  declare payment_method: string;
  declare payment_status: string;
  declare subtotal: number;
  declare delivery_fee: number;
  declare discount: number;
  declare tax: number;
  declare total_amount: number;
  declare status: string;
  declare driver_id?: number;
  declare delivery_otp?: string;
  declare notes?: string;
  declare estimated_delivery?: string;
  declare estimated_prep_time?: number;
  declare rejection_reason?: string;
  declare cancellation_reason?: string;
  declare accepted_at?: Date;
  declare ready_at?: Date;
  declare picked_at?: Date;
  declare delivered_at?: Date;
  declare cancelled_at?: Date;
  declare delivery?: Delivery;
  declare Restaurant?: Restaurant;
  declare orderItems?: OrderItem[];
  declare payments?: Payment[];
  declare statusHistory?: OrderStatusHistory[];
  declare deliveryAssignments?: DeliveryAssignment[];
}
Order.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_number: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: true },
    restaurant_id: { type: DataTypes.INTEGER, allowNull: true },
    branch_id: { type: DataTypes.INTEGER, allowNull: true },
    first_name: { type: DataTypes.STRING(100), allowNull: false },
    last_name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: false },
    city: { type: DataTypes.STRING(100), allowNull: false },
    state: { type: DataTypes.STRING(100), allowNull: false },
    pincode: { type: DataTypes.STRING(10), allowNull: false },
    payment_method: { type: DataTypes.STRING(50), defaultValue: "COD" },
    payment_status: { type: DataTypes.STRING(50), defaultValue: "Pending" },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    delivery_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 40 },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    tax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    total_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "NEW_ORDER",
    },
    driver_id: { type: DataTypes.INTEGER, allowNull: true },
    delivery_otp: { type: DataTypes.STRING(10), defaultValue: "4821" },
    notes: { type: DataTypes.TEXT, allowNull: true },
    estimated_delivery: { type: DataTypes.STRING(50), defaultValue: "30-40 mins" },
    estimated_prep_time: { type: DataTypes.INTEGER, defaultValue: 25 },
    rejection_reason: { type: DataTypes.STRING(255), allowNull: true },
    cancellation_reason: { type: DataTypes.STRING(255), allowNull: true },
    accepted_at: { type: DataTypes.DATE, allowNull: true },
    ready_at: { type: DataTypes.DATE, allowNull: true },
    picked_at: { type: DataTypes.DATE, allowNull: true },
    delivered_at: { type: DataTypes.DATE, allowNull: true },
    cancelled_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: "Orders", timestamps: true }
);

// 8. OrderItem
export class OrderItem extends Model {
  declare id: number;
  declare order_id: number;
  declare item_id?: number;
  declare item_name: string;
  declare price: number;
  declare quantity: number;
  declare total: number;
}
OrderItem.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER, allowNull: false },
    item_id: { type: DataTypes.INTEGER, allowNull: true },
    item_name: { type: DataTypes.STRING(150), allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  },
  { sequelize, tableName: "OrderItems", timestamps: true }
);

// 9. Delivery
export class Delivery extends Model {
  declare id: number;
  declare order_id: number;
  declare driver_id: number;
  declare status: "AVAILABLE" | "ASSIGNED" | "ARRIVED_AT_RESTAURANT" | "PICKED_UP" | "ARRIVED_AT_CUSTOMER" | "DELIVERED" | "CANCELLED" | "FAILED";
  declare pickup_time?: Date;
  declare dropoff_time?: Date;
  declare current_lat?: number;
  declare current_lng?: number;
  declare distance_km?: number;
  declare driver_fee?: number;
  declare failed_reason?: string;
  declare assigned_at?: Date;
  declare Order?: Order;
}
Delivery.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER, allowNull: false },
    driver_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(50), defaultValue: "AVAILABLE" },
    pickup_time: { type: DataTypes.DATE, allowNull: true },
    dropoff_time: { type: DataTypes.DATE, allowNull: true },
    current_lat: { type: DataTypes.DECIMAL(10, 7), defaultValue: 12.9716 },
    current_lng: { type: DataTypes.DECIMAL(10, 7), defaultValue: 77.5946 },
    distance_km: { type: DataTypes.DECIMAL(5, 2), defaultValue: 3.5 },
    driver_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 60.0 },
    failed_reason: { type: DataTypes.STRING(255), allowNull: true },
    assigned_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: "Deliveries", timestamps: true }
);

// 10. Promotion
export class Promotion extends Model {
  declare id: number;
  declare code: string;
  declare description: string;
  declare discount_type: "PERCENT" | "FLAT";
  declare discount_val: number;
  declare min_order_val: number;
  declare max_discount: number;
  declare valid_until: Date;
  declare is_active: boolean;
}
Promotion.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    description: { type: DataTypes.STRING(255), allowNull: true },
    discount_type: { type: DataTypes.STRING(20), defaultValue: "PERCENT" },
    discount_val: { type: DataTypes.DECIMAL(10, 2), defaultValue: 20 },
    min_order_val: { type: DataTypes.DECIMAL(10, 2), defaultValue: 200 },
    max_discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 100 },
    valid_until: { type: DataTypes.DATE, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { sequelize, tableName: "Promotions", timestamps: true }
);

// 11. Review
export class Review extends Model {
  declare id: number;
  declare order_id?: number;
  declare user_id: number;
  declare restaurant_id: number;
  declare rating: number;
  declare comment: string;
}
Review.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER, allowNull: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    restaurant_id: { type: DataTypes.INTEGER, allowNull: false },
    rating: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
    comment: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: "Reviews", timestamps: true }
);

// 12. Notification
export class Notification extends Model {
  declare id: number;
  declare user_id: number;
  declare title: string;
  declare message: string;
  declare type: string;
  declare is_read: boolean;
}
Notification.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(150), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.STRING(50), defaultValue: "ORDER_STATUS" },
    is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { sequelize, tableName: "Notifications", timestamps: true }
);

// 13. SupportTicket
export class SupportTicket extends Model {
  declare id: number;
  declare user_id: number;
  declare order_id?: number;
  declare subject: string;
  declare message: string;
  declare status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  declare priority: "LOW" | "MEDIUM" | "HIGH";
}
SupportTicket.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    order_id: { type: DataTypes.INTEGER, allowNull: true },
    subject: { type: DataTypes.STRING(200), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.STRING(50), defaultValue: "OPEN" },
    priority: { type: DataTypes.STRING(20), defaultValue: "MEDIUM" },
  },
  { sequelize, tableName: "SupportTickets", timestamps: true }
);

// 14. Payment
export class Payment extends Model {
  declare id: number;
  declare order_id: number;
  declare transaction_id: string;
  declare amount: number;
  declare currency: string;
  declare method: string;
  declare status: "INITIATED" | "SUCCESS" | "FAILED" | "REFUNDED";
  declare idempotency_key?: string;
  declare gateway_response?: any;
}
Payment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER, allowNull: false },
    transaction_id: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING(10), defaultValue: "INR" },
    method: { type: DataTypes.STRING(50), defaultValue: "COD" },
    status: { type: DataTypes.STRING(50), defaultValue: "INITIATED" },
    idempotency_key: { type: DataTypes.STRING(150), allowNull: true, unique: true },
    gateway_response: { type: DataTypes.JSON, defaultValue: {} },
  },
  { sequelize, tableName: "Payments", timestamps: true }
);

// 15. OrderStatusHistory
export class OrderStatusHistory extends Model {
  declare id: number;
  declare order_id: number;
  declare status: string;
  declare notes?: string;
  declare changed_by_user_id?: number;
  declare changed_by_role?: string;
}
OrderStatusHistory.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(50), allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    changed_by_user_id: { type: DataTypes.INTEGER, allowNull: true },
    changed_by_role: { type: DataTypes.STRING(50), defaultValue: "SYSTEM" },
  },
  { sequelize, tableName: "OrderStatusHistories", timestamps: true }
);

// 16. DeliveryAssignment
export class DeliveryAssignment extends Model {
  declare id: number;
  declare order_id: number;
  declare driver_id: number;
  declare status: "OFFERED" | "ACCEPTED" | "REJECTED" | "EXPIRED";
  declare rejection_reason?: string;
  declare offered_at: Date;
  declare responded_at?: Date;
}
DeliveryAssignment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER, allowNull: false },
    driver_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(50), defaultValue: "OFFERED" },
    rejection_reason: { type: DataTypes.STRING(255), allowNull: true },
    offered_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    responded_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: "DeliveryAssignments", timestamps: true }
);

// 17. AuditLog
export class AuditLog extends Model {
  declare id: number;
  declare action: string;
  declare actor_id?: number;
  declare actor_role?: string;
  declare target_type: string;
  declare target_id?: number;
  declare details?: any;
}
AuditLog.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    action: { type: DataTypes.STRING(100), allowNull: false },
    actor_id: { type: DataTypes.INTEGER, allowNull: true },
    actor_role: { type: DataTypes.STRING(50), defaultValue: "SYSTEM" },
    target_type: { type: DataTypes.STRING(50), allowNull: false },
    target_id: { type: DataTypes.INTEGER, allowNull: true },
    details: { type: DataTypes.JSON, defaultValue: {} },
  },
  { sequelize, tableName: "AuditLogs", timestamps: true }
);

// 18. UserAddress (Customer Saved Addresses)
export class UserAddress extends Model {
  declare id: number;
  declare user_id: number;
  declare label: string; // Home, Work, Other
  declare address_line: string;
  declare landmark?: string;
  declare city: string;
  declare state: string;
  declare pincode: string;
  declare lat?: number;
  declare lng?: number;
  declare is_default: boolean;
}
UserAddress.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING(50), defaultValue: "Home" },
    address_line: { type: DataTypes.STRING(255), allowNull: false },
    landmark: { type: DataTypes.STRING(150), allowNull: true },
    city: { type: DataTypes.STRING(100), defaultValue: "Bengaluru" },
    state: { type: DataTypes.STRING(100), defaultValue: "Karnataka" },
    pincode: { type: DataTypes.STRING(10), defaultValue: "560038" },
    lat: { type: DataTypes.DECIMAL(10, 7), defaultValue: 12.9716 },
    lng: { type: DataTypes.DECIMAL(10, 7), defaultValue: 77.5946 },
    is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { sequelize, tableName: "UserAddresses", timestamps: true }
);

// ==========================================
// ASSOCIATIONS
// ==========================================

Category.hasMany(SubCategory, { foreignKey: "category_id", onDelete: "CASCADE" });
SubCategory.belongsTo(Category, { foreignKey: "category_id" });

Category.hasMany(Item, { foreignKey: "category_id", onDelete: "CASCADE" });
Item.belongsTo(Category, { foreignKey: "category_id" });

SubCategory.hasMany(Item, { foreignKey: "sub_category_id", onDelete: "CASCADE" });
Item.belongsTo(SubCategory, { foreignKey: "sub_category_id" });

Restaurant.hasMany(Branch, { foreignKey: "restaurant_id", constraints: false });
Branch.belongsTo(Restaurant, { foreignKey: "restaurant_id", constraints: false });

Restaurant.hasMany(Item, { foreignKey: "restaurant_id", constraints: false });
Item.belongsTo(Restaurant, { foreignKey: "restaurant_id", constraints: false });

Restaurant.hasMany(Order, { foreignKey: "restaurant_id", constraints: false });
Order.belongsTo(Restaurant, { foreignKey: "restaurant_id", constraints: false });

Order.hasMany(OrderItem, { foreignKey: "order_id", as: "orderItems", constraints: false });
OrderItem.belongsTo(Order, { foreignKey: "order_id", as: "order", constraints: false });

Order.hasOne(Delivery, { foreignKey: "order_id", as: "delivery", constraints: false });
Delivery.belongsTo(Order, { foreignKey: "order_id", constraints: false });

Order.hasMany(Payment, { foreignKey: "order_id", as: "payments", constraints: false });
Payment.belongsTo(Order, { foreignKey: "order_id", constraints: false });

Order.hasMany(OrderStatusHistory, { foreignKey: "order_id", as: "statusHistory", constraints: false });
OrderStatusHistory.belongsTo(Order, { foreignKey: "order_id", constraints: false });

Order.hasMany(DeliveryAssignment, { foreignKey: "order_id", as: "deliveryAssignments", constraints: false });
DeliveryAssignment.belongsTo(Order, { foreignKey: "order_id", constraints: false });

DeliveryAssignment.belongsTo(User, { foreignKey: "driver_id", as: "driver", constraints: false });
Delivery.belongsTo(User, { foreignKey: "driver_id", as: "driver", constraints: false });
Order.belongsTo(User, { foreignKey: "customer_id", as: "customer", constraints: false });

Restaurant.hasMany(Review, { foreignKey: "restaurant_id", constraints: false });
Review.belongsTo(Restaurant, { foreignKey: "restaurant_id", constraints: false });

User.hasMany(Review, { foreignKey: "user_id", constraints: false });
Review.belongsTo(User, { foreignKey: "user_id", constraints: false });

User.hasMany(UserAddress, { foreignKey: "user_id", as: "addresses", constraints: false });
UserAddress.belongsTo(User, { foreignKey: "user_id", constraints: false });

// ==========================================
// DATABASE INIT & SEEDING
// ==========================================

export async function initDatabase() {
  const connection = await mysql.createConnection({
    host: config.db.host,
    user: config.db.user,
    password: config.db.password,
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.name}\`;`);
  await connection.end();

  await sequelize.authenticate();
  console.log("MySQL Database Connected Successfully.");

  await sequelize.sync();
  console.log("All Database Models Synced with MySQL.");

  try {
    const [cols]: any = await sequelize.query("SHOW COLUMNS FROM `Users`;");
    const colNames = cols.map((c: any) => c.Field);
    if (!colNames.includes("reset_password_token")) {
      await sequelize.query("ALTER TABLE `Users` ADD COLUMN `reset_password_token` VARCHAR(255) NULL;");
    }
    if (!colNames.includes("reset_password_expires")) {
      await sequelize.query("ALTER TABLE `Users` ADD COLUMN `reset_password_expires` DATETIME NULL;");
    }
    if (!colNames.includes("verification_otp")) {
      await sequelize.query("ALTER TABLE `Users` ADD COLUMN `verification_otp` VARCHAR(20) NULL;");
    }
    if (!colNames.includes("is_verified")) {
      await sequelize.query("ALTER TABLE `Users` ADD COLUMN `is_verified` TINYINT(1) DEFAULT 1;");
    }
    if (!colNames.includes("loyalty_points")) {
      await sequelize.query("ALTER TABLE `Users` ADD COLUMN `loyalty_points` INT DEFAULT 150;");
    }
  } catch (colErr) {
    console.warn("User column migration check:", colErr);
  }

  await seedEnterprisePlatform();
}

async function seedEnterprisePlatform() {
  try {
    // 1. Seed Roles & Users
    const adminExists = await User.findOne({ where: { role: "admin" } });
    if (!adminExists) {
      const hashedAdminPassword = await bcrypt.hash("Admin@123", 10);
      await User.create({
        name: "Super Admin",
        email: "admin@tomato.com",
        phone: "9999999999",
        password: hashedAdminPassword,
        role: "admin",
        wallet_balance: 10000,
      });
      console.log("✅ Seeded Super Admin");
    }

    const restaurantOwnerExists = await User.findOne({ where: { email: "owner@tomato.com" } });
    if (!restaurantOwnerExists) {
      const hash = await bcrypt.hash("Owner@123", 10);
      await User.create({
        name: "Chef Marco Rossi",
        email: "owner@tomato.com",
        phone: "9876543210",
        password: hash,
        role: "restaurant",
        wallet_balance: 5000,
      });
      console.log("✅ Seeded Restaurant Partner");
    }

    const riderExists = await User.findOne({ where: { email: "rider@tomato.com" } });
    if (!riderExists) {
      const hash = await bcrypt.hash("Rider@123", 10);
      await User.create({
        name: "Alex Thunder",
        email: "rider@tomato.com",
        phone: "9123456780",
        password: hash,
        role: "delivery",
        wallet_balance: 1200,
      });
      console.log("✅ Seeded Delivery Partner");
    }

    const customerExists = await User.findOne({ where: { email: "user@tomato.com" } });
    if (!customerExists) {
      const hash = await bcrypt.hash("User@123", 10);
      await User.create({
        name: "FoodHub Customer",
        email: "user@tomato.com",
        phone: "8888888888",
        password: hash,
        role: "customer",
        address: "42 MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        wallet_balance: 500,
      });
      console.log("✅ Seeded Customer");
    }

    const addrCount = await UserAddress.count();
    if (addrCount === 0) {
      await UserAddress.bulkCreate([
        {
          user_id: 1,
          label: "Home",
          address_line: "Flat 402, Sunshine Residency, 100 Feet Road",
          landmark: "Near Indiranagar Metro Station",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560038",
          lat: 12.9784,
          lng: 77.6408,
          is_default: true,
        },
        {
          user_id: 1,
          label: "Work",
          address_line: "Embassy TechVillage, Block B, Outer Ring Road",
          landmark: "Devarabeesanahalli",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560103",
          lat: 12.9279,
          lng: 77.6848,
          is_default: false,
        },
      ]);
      console.log("✅ Seeded Customer Saved Addresses");
    }

    // 2. Seed Restaurants
    const rCount = await Restaurant.count();
    if (rCount === 0) {
      const defaultRestaurants = [
        {
          name: "FoodHub Grand Central",
          slug: "foodhub-grand-central",
          description: "Fresh authentic Italian pasta, artisan stone-baked pizzas, and gourmet salads.",
          cuisine: "Italian • Fast Food • Healthy",
          rating: 4.8,
          review_count: 340,
          avg_delivery_time: 25,
          min_order: 149,
          banner_image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
          logo: "https://res.cloudinary.com/s6chjv3q/image/upload/v1/tomato-food-app/logo",
          is_active: true,
          is_featured: true,
        },
        {
          name: "Tokyo Ramen & Sushi Bar",
          slug: "tokyo-ramen-sushi",
          description: "Authentic slow-simmered tonkotsu broth, hand-crafted gyoza, and fresh sashimi.",
          cuisine: "Japanese • Asian • Noodles",
          rating: 4.9,
          review_count: 512,
          avg_delivery_time: 35,
          min_order: 199,
          banner_image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80",
          logo: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=300&q=80",
          is_active: true,
          is_featured: true,
        },
        {
          name: "The Royal Biryani & Tandoor",
          slug: "royal-biryani-tandoor",
          description: "Fragrant saffron dum biryani, smoky charcoal kebabs, and rich Mughlai gravies.",
          cuisine: "North Indian • Biryani • Mughlai",
          rating: 4.7,
          review_count: 820,
          avg_delivery_time: 30,
          min_order: 179,
          banner_image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
          logo: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=300&q=80",
          is_active: true,
          is_featured: true,
        },
        {
          name: "Sweet Craving Bakery & Cafe",
          slug: "sweet-craving-bakery",
          description: "Artisan pastries, French croissants, decadent cheesecakes, and specialty coffees.",
          cuisine: "Bakery • Desserts • Cafe",
          rating: 4.6,
          review_count: 190,
          avg_delivery_time: 20,
          min_order: 99,
          banner_image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80",
          logo: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80",
          is_active: true,
          is_featured: false,
        },
      ];

      for (const r of defaultRestaurants) {
        const created = await Restaurant.create(r);
        await Branch.create({
          restaurant_id: created.id,
          name: `${created.name} - Downtown Outlet`,
          address: "100 Central Boulevard",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560001",
          phone: "080-23456789",
          is_open: true,
        });
      }
      console.log("✅ Seeded Multi-Restaurant Fleet & Outlets");
    }

    // 3. Seed Promotions
    const promoCount = await Promotion.count();
    if (promoCount === 0) {
      await Promotion.bulkCreate([
        {
          code: "WELCOME50",
          description: "50% OFF on your first 3 food deliveries!",
          discount_type: "PERCENT",
          discount_val: 50,
          min_order_val: 149,
          max_discount: 100,
          is_active: true,
        },
        {
          code: "TOMATO20",
          description: "20% OFF on gourmet meals over ₹300",
          discount_type: "PERCENT",
          discount_val: 20,
          min_order_val: 300,
          max_discount: 75,
          is_active: true,
        },
        {
          code: "FLAT100",
          description: "Flat ₹100 cashback on orders above ₹499",
          discount_type: "FLAT",
          discount_val: 100,
          min_order_val: 499,
          max_discount: 100,
          is_active: true,
        },
      ]);
      console.log("✅ Seeded Promotional Campaigns");
    }

    // 4. Seed Support Tickets
    const ticketCount = await SupportTicket.count();
    if (ticketCount === 0) {
      await SupportTicket.bulkCreate([
        {
          user_id: 1,
          subject: "Spill-free container packaging request",
          message: "Please ensure soup items are securely sealed with thermal shrink tape.",
          status: "OPEN",
          priority: "MEDIUM",
        },
        {
          user_id: 1,
          subject: "Address delivery landmark correction",
          message: "Rider needed assistance locating Block B gate 2 entrance.",
          status: "OPEN",
          priority: "LOW",
        },
      ]);
      console.log("✅ Seeded Initial Support Tickets");
    }

    // 5. Seed Customer Reviews
    const revCount = await Review.count();
    if (revCount === 0) {
      await Review.bulkCreate([
        {
          restaurant_id: 1,
          user_id: 1,
          rating: 5,
          comment: "The steaming chicken biryani was fragrant, perfectly spiced, and delivered piping hot within 20 mins! 5 stars.",
        },
        {
          restaurant_id: 1,
          user_id: 1,
          rating: 5,
          comment: "Loved the royal Indian thali, rich paneer curry and fresh hot breads. Highly recommend!",
        },
        {
          restaurant_id: 2,
          user_id: 1,
          rating: 5,
          comment: "Creamy shrimp alfredo pasta arrived in spill-proof packaging. Top gourmet quality.",
        },
      ]);
      console.log("✅ Seeded Initial Reviews");
    }
  } catch (err) {
    console.error("Seeding warning:", err);
  }
}
