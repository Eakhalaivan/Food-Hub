const sequelize = require("../config/database");

const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const Item = require("../models/item");

// =====================================================
// CREATE ORDER
// =====================================================

const createOrder = async (req, res) => {
  let transaction;

  try {
    console.log("\n==============================");
    console.log("CREATE ORDER");
    console.log(
      "BODY:",
      JSON.stringify(req.body, null, 2)
    );
    console.log("==============================\n");

    transaction = await sequelize.transaction();

    const first_name = req.body.first_name || (req.body.customerName ? req.body.customerName.split(" ")[0] : "Customer");
    const last_name = req.body.last_name || (req.body.customerName ? req.body.customerName.split(" ").slice(1).join(" ") : "User") || "User";
    const email = req.body.email || "customer@foodhub.com";
    const phone = req.body.phone || req.body.customerPhone || "+91 98765 43210";
    const address = req.body.address || "123 Anna Salai, T. Nagar";
    const city = req.body.city || "Chennai";
    const state = req.body.state || "Tamil Nadu";
    const pincode = req.body.pincode || "600017";
    const payment_method = req.body.payment_method || req.body.paymentMethod || "card";
    const items = req.body.items || [];

    // =================================================
    // CUSTOMER VALIDATION
    // =================================================

    if (
      !first_name?.trim() ||
      !phone?.trim() ||
      !address?.trim()
    ) {
      await transaction.rollback();

      return res.status(400).json({
        message: "Please provide all required details (name, phone, address)",
      });
    }

    // =================================================
    // CART VALIDATION
    // =================================================

    if (!Array.isArray(items) || items.length === 0) {
      await transaction.rollback();

      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    let subtotal = 0;

    const orderItems = [];

    // =================================================
    // PROCESS CART ITEMS
    // =================================================

    for (const cartItem of items) {
      const itemId = Number(cartItem.item_id || cartItem.itemId || 1);
      const quantity = Number(cartItem.quantity || 1);

      const frontendName =
        cartItem.item_name || cartItem.name || "Food Item";

      const frontendPrice =
        Number(cartItem.price || 0);

      console.log(
        "Checking:",
        itemId,
        frontendName,
        quantity
      );

      // Validate quantity
      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        await transaction.rollback();

        return res.status(400).json({
          message: "Invalid quantity",
        });
      }

      // Find DB item
      let dbItem = null;

      if (
        Number.isInteger(itemId) &&
        itemId > 0
      ) {
        dbItem = await Item.findByPk(itemId, {
          transaction,
        });
      }

      let itemName;
      let price;
      let savedItemId = null;

      // DATABASE ITEM
      if (dbItem) {
        itemName = dbItem.name;
        price = Number(dbItem.price);
        savedItemId = dbItem.id;

        console.log(
          "DB ITEM FOUND:",
          itemName,
          price
        );
      }

      // STATIC FRONTEND ITEM
      else {
        itemName = frontendName;
        price = frontendPrice;
        savedItemId = null;

        console.log(
          "STATIC ITEM:",
          itemName,
          price
        );
      }

      // Validate price
      if (
        !Number.isFinite(price) ||
        price < 0
      ) {
        await transaction.rollback();

        return res.status(400).json({
          message: `Invalid price for ${itemName}`,
        });
      }

      const itemTotal = price * quantity;

      subtotal += itemTotal;

      orderItems.push({
        item_id: savedItemId,
        item_name: itemName,
        price,
        quantity,
        total: itemTotal,
      });
    }

    // =================================================
    // DELIVERY FEE
    // =================================================

    const deliveryFee =
      subtotal >= 500 ? 0 : 40;

    // =================================================
    // TOTAL
    // =================================================

    const totalAmount =
      subtotal + deliveryFee;

    console.log("SUBTOTAL:", subtotal);
    console.log("DELIVERY:", deliveryFee);
    console.log("TOTAL:", totalAmount);

    // =================================================
    // CREATE ORDER
    // =================================================

    const order = await Order.create(
      {
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),

        payment_method:
          payment_method || "COD",

        subtotal,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,

        // IMPORTANT
        status: "Pending",
      },
      {
        transaction,
      }
    );

    console.log(
      "ORDER CREATED:",
      order.id
    );

    // =================================================
    // CREATE ORDER ITEMS
    // =================================================

    for (const item of orderItems) {
      await OrderItem.create(
        {
          order_id: order.id,
          item_id: item.item_id,
          item_name: item.item_name,
          price: item.price,
          quantity: item.quantity,
          total: item.total,
        },
        {
          transaction,
        }
      );
    }

    // =================================================
    // COMMIT
    // =================================================

    await transaction.commit();

    console.log(
      "ORDER CREATED SUCCESSFULLY:",
      order.id
    );

    return res.status(201).json({
      message: "Order placed successfully",

      order: {
        id: order.id,
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,
        status: "Pending",
      },
    });
  } catch (error) {
    console.error(
      "\n=============================="
    );

    console.error(
      "CREATE ORDER ERROR"
    );

    console.error(
      "MESSAGE:",
      error.message
    );

    console.error(
      "NAME:",
      error.name
    );

    console.error(
      "STACK:",
      error.stack
    );

    console.error(
      "==============================\n"
    );

    if (transaction) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        console.error(
          "ROLLBACK ERROR:",
          rollbackError.message
        );
      }
    }

    return res.status(500).json({
      message: "Error creating order",
      error: error.message,
    });
  }
};

// =====================================================
// GET ALL ORDERS
// =====================================================

const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      order: [["id", "DESC"]],
    });

    return res.status(200).json(orders);
  } catch (error) {
    console.error(
      "GET ORDERS ERROR:",
      error
    );

    return res.status(500).json({
      message: "Error fetching orders",
      error: error.message,
    });
  }
};

// =====================================================
// GET ORDER BY ID
// =====================================================

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(
      req.params.id
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error(
      "GET ORDER ERROR:",
      error
    );

    return res.status(500).json({
      message: "Error fetching order",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE ORDER STATUS
// =====================================================

const updateOrderStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    // Allowed statuses
    const allowedStatuses = [
      "Pending",
      "Preparing",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    // Validate order id
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
        allowedStatuses,
      });
    }

    // Find order
    const order = await Order.findByPk(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // Update status
    order.status = status;

    await order.save();

    console.log(
      `ORDER #${orderId} STATUS UPDATED: ${status}`
    );

    return res.status(200).json({
      message:
        "Order status updated successfully",

      order,
    });
  } catch (error) {
    console.error(
      "UPDATE ORDER STATUS ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Error updating order status",

      error:
        error.message,
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};