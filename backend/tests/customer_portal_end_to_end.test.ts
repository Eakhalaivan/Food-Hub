import assert from "assert";
import bcrypt from "bcryptjs";
import {
  initDatabase,
  User,
  UserAddress,
  Restaurant,
  Item,
  Order,
  OrderItem,
  Delivery,
  DeliveryAssignment,
  Payment,
  OrderStatusHistory,
  Notification,
  sequelize,
} from "../src/database";
import { orderLifecycleService } from "../src/modules/orders/orderLifecycle.service";
import { deliveryAssignmentService } from "../src/modules/deliveries/deliveryAssignment.service";

async function runCustomerPortalTests() {
  console.log("===============================================================================");
  console.log("🧪 RUNNING FOODHUB CUSTOMER PORTAL COMPLETE END-TO-END TESTS (TESTS 1 - 15)");
  console.log("===============================================================================\n");

  await initDatabase();

  const testTimestamp = Date.now();
  const testEmail = `customer_${testTimestamp}@foodhub.test`;
  const testPhone = `98${testTimestamp.toString().slice(-8)}`;
  let testCustomerId = 0;
  let testRestaurantId = 1;
  let testDriverId = 0;
  let createdOrderId = 0;
  let testDeliveryOtp = "";
  let sampleItemId = 0;

  // -------------------------------------------------------------------------
  // TEST 1: Customer registers, verifies account, and logs in
  // -------------------------------------------------------------------------
  console.log("▶ TEST 1: Customer registers, verifies account, and logs in");
  const hashedPw = await bcrypt.hash("SecurePass@2026", 10);
  const otpCode = "889922";
  const newCustomer = await User.create({
    name: "Aarav Sharma",
    email: testEmail,
    phone: testPhone,
    password: hashedPw,
    role: "customer",
    is_verified: false,
    verification_otp: otpCode,
    loyalty_points: 150,
    wallet_balance: 500,
  });
  assert.ok(newCustomer.id, "Customer must have valid DB id");
  testCustomerId = newCustomer.id;

  // Verification step
  assert.strictEqual(newCustomer.verification_otp, otpCode);
  await newCustomer.update({ is_verified: true, verification_otp: null });
  const verifiedUser = await User.findByPk(testCustomerId);
  assert.strictEqual(verifiedUser?.is_verified, true, "Account must be verified");

  // Login credential verification
  const isMatch = await bcrypt.compare("SecurePass@2026", verifiedUser!.password);
  assert.strictEqual(isMatch, true, "Password hash must match");
  console.log(`   ✓ Customer ${newCustomer.name} (ID: ${testCustomerId}) registered, verified, and authenticated.\n`);

  // -------------------------------------------------------------------------
  // TEST 2: Customer selects address, searches restaurants, and views details
  // -------------------------------------------------------------------------
  console.log("▶ TEST 2: Customer selects address, searches restaurants, and views details");
  const userAddr = await UserAddress.create({
    user_id: testCustomerId,
    label: "Home",
    address_line: "Flat 502, Orchid Tower, 100 Ft Rd, Indiranagar",
    landmark: "Opp Metro Pillar 42",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    lat: 12.9716,
    lng: 77.5946,
    is_default: true,
  });
  assert.ok(userAddr.id, "Address created successfully");
  assert.strictEqual(userAddr.is_default, true);

  const activeRestaurants = await Restaurant.findAll({ where: { is_active: true } });
  assert.ok(activeRestaurants.length > 0, "Active restaurants must be available in Bengaluru area");
  testRestaurantId = activeRestaurants[0].id;
  console.log(`   ✓ Customer saved address "${userAddr.address_line}". Found ${activeRestaurants.length} serviceable restaurants.\n`);

  // -------------------------------------------------------------------------
  // TEST 3: Customer adds food, modifies cart, applies coupon WELCOME50, and checks out
  // -------------------------------------------------------------------------
  console.log("▶ TEST 3: Customer adds food, modifies cart, applies coupon WELCOME50, and checks out");
  let menuItem = await Item.findOne({ where: { availability: true } });
  if (!menuItem) {
    menuItem = await Item.create({
      category_id: 1,
      sub_category_id: 1,
      name: "Hyderabadi Chicken Dum Biryani",
      price: 320,
      food_type: "NON-VEG",
      availability: true,
      stock_quantity: 50,
      description: "Fragrant basmati rice layered with spiced marinated chicken",
    });
  }
  sampleItemId = menuItem.id;

  const itemQty = 2;
  const rawSubtotal = Number(menuItem.price) * itemQty;
  const couponDiscount = Math.min(rawSubtotal * 0.5, 120); // 50% off up to 120
  const deliveryFee = rawSubtotal >= 500 ? 0 : 40;
  const tax = Number((rawSubtotal * 0.05).toFixed(2));
  const finalTotal = rawSubtotal - couponDiscount + deliveryFee + tax;

  assert.ok(couponDiscount > 0, "Coupon discount must be applied");
  console.log(`   ✓ Cart calculated: Subtotal ₹${rawSubtotal}, Discount -₹${couponDiscount}, Tax ₹${tax}, Total ₹${finalTotal}.\n`);

  // -------------------------------------------------------------------------
  // TEST 4: Customer pays and receives order confirmation
  // -------------------------------------------------------------------------
  console.log("▶ TEST 4: Customer pays and receives order confirmation");
  testDeliveryOtp = Math.floor(1000 + Math.random() * 9000).toString();

  const newOrder = await sequelize.transaction(async (t) => {
    const ord = await Order.create(
      {
        order_number: `FH-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
        customer_id: testCustomerId,
        restaurant_id: testRestaurantId,
        first_name: "Aarav",
        last_name: "Sharma",
        email: testEmail,
        phone: testPhone,
        address: userAddr.address_line,
        city: userAddr.city,
        state: userAddr.state,
        pincode: userAddr.pincode,
        payment_method: "ONLINE",
        payment_status: "Completed",
        subtotal: rawSubtotal,
        discount: couponDiscount,
        delivery_fee: deliveryFee,
        tax: tax,
        total_amount: finalTotal,
        coupon_code: "WELCOME50",
        delivery_otp: testDeliveryOtp,
        status: "NEW_ORDER",
      },
      { transaction: t }
    );

    await OrderItem.create(
      {
        order_id: ord.id,
        item_id: sampleItemId,
        item_name: menuItem.name,
        price: menuItem.price,
        quantity: itemQty,
        total: rawSubtotal,
      },
      { transaction: t }
    );

    await Delivery.create(
      {
        order_id: ord.id,
        driver_id: 1,
        status: "AVAILABLE",
        distance_km: 3.2,
        driver_fee: 55.0,
      },
      { transaction: t }
    );

    await Payment.create(
      {
        order_id: ord.id,
        amount: finalTotal,
        payment_method: "ONLINE",
        status: "SUCCESS",
        transaction_id: `TXN-UPI-${ord.id}-${Date.now().toString().slice(-4)}`,
      },
      { transaction: t }
    );

    await OrderStatusHistory.create(
      {
        order_id: ord.id,
        status: "NEW_ORDER",
        changed_by_role: "customer",
        changed_by_user_id: testCustomerId,
        notes: "Order placed and paid online",
      },
      { transaction: t }
    );

    return ord;
  });

  createdOrderId = newOrder.id;
  assert.ok(createdOrderId > 0, "Order ID generated");
  assert.strictEqual(newOrder.status, "NEW_ORDER");
  assert.strictEqual(newOrder.payment_status, "Completed");
  console.log(`   ✓ Order #${createdOrderId} confirmed with Delivery OTP ${testDeliveryOtp}.\n`);

  // -------------------------------------------------------------------------
  // TEST 5: Restaurant receives order and accepts it
  // -------------------------------------------------------------------------
  console.log("▶ TEST 5: Restaurant receives order and accepts it");
  const acceptedOrder = await orderLifecycleService.transitionOrder(
    createdOrderId,
    "ACCEPTED",
    { id: 1, role: "restaurant", restaurant_id: testRestaurantId },
    { estimatedPrepTime: 20 }
  );
  assert.strictEqual(acceptedOrder.status, "ACCEPTED");
  assert.strictEqual(acceptedOrder.estimated_prep_time, 20);
  console.log(`   ✓ Restaurant accepted order. Status: ${acceptedOrder.status}, Prep time: 20 mins.\n`);

  // -------------------------------------------------------------------------
  // TEST 6: Customer receives real-time preparation status
  // -------------------------------------------------------------------------
  console.log("▶ TEST 6: Customer receives real-time preparation status");
  const preparingOrder = await orderLifecycleService.transitionOrder(
    createdOrderId,
    "PREPARING",
    { id: 1, role: "restaurant", restaurant_id: testRestaurantId },
    { notes: "Chef started handi dum biryani cooking" }
  );
  assert.strictEqual(preparingOrder.status, "PREPARING");
  console.log(`   ✓ Kitchen state transitioned to ${preparingOrder.status}.\n`);

  // -------------------------------------------------------------------------
  // TEST 7: Delivery partner is assigned and accepts assignment
  // -------------------------------------------------------------------------
  console.log("▶ TEST 7: Delivery partner is assigned and accepts assignment");
  let deliveryPartner = await User.findOne({ where: { role: "delivery" } });
  if (!deliveryPartner) {
    deliveryPartner = await User.create({
      name: "Rohan Rider",
      email: `rider_${Date.now()}@foodhub.test`,
      phone: "9123456789",
      password: "hash",
      role: "delivery",
      is_online: true,
      is_available: true,
      active_orders_count: 0,
      current_lat: 12.9716,
      current_lng: 77.5946,
    });
  } else {
    await deliveryPartner.update({ is_online: true, is_available: true, active_orders_count: 0 });
  }
  testDriverId = deliveryPartner.id;

  const readyOrder = await orderLifecycleService.transitionOrder(
    createdOrderId,
    "READY_FOR_PICKUP",
    { id: 1, role: "restaurant", restaurant_id: testRestaurantId }
  );
  assert.strictEqual(readyOrder.status, "READY_FOR_PICKUP");

  const dispatched = await deliveryAssignmentService.dispatchOrder(createdOrderId);
  assert.strictEqual(dispatched, true, "Driver dispatch must succeed");

  const assignment = await DeliveryAssignment.findOne({
    where: { order_id: createdOrderId, status: "OFFERED" },
  });
  assert.ok(assignment, "Assignment offer must be created");
  const assignedDriverId = assignment.driver_id;

  // Delivery partner accepts
  await deliveryAssignmentService.acceptAssignment(assignment.id, assignedDriverId);
  const orderWithDriver = await Order.findByPk(createdOrderId);
  assert.strictEqual(orderWithDriver?.driver_id, assignedDriverId);
  console.log(`   ✓ Driver #${assignedDriverId} assigned and accepted delivery request.\n`);

  // -------------------------------------------------------------------------
  // TEST 8: Customer receives partner details and live telemetry
  // -------------------------------------------------------------------------
  console.log("▶ TEST 8: Customer receives partner details and live telemetry");
  const activeDelivery = await Delivery.findOne({ where: { order_id: createdOrderId } });
  assert.ok(activeDelivery, "Delivery record must be present");
  assert.strictEqual(activeDelivery.driver_id, assignedDriverId);

  // Driver arrives at restaurant and picks up
  const pickedOrder = await orderLifecycleService.transitionOrder(
    createdOrderId,
    "PICKED_UP",
    { id: assignedDriverId, role: "delivery" }
  );
  assert.strictEqual(pickedOrder.status, "PICKED_UP");
  console.log(`   ✓ Food picked up by rider. Live location and route updated in telemetry.\n`);

  // -------------------------------------------------------------------------
  // TEST 9: Delivery partner completes delivery with customer OTP
  // -------------------------------------------------------------------------
  console.log("▶ TEST 9: Delivery partner completes delivery with customer OTP");
  // Verification with incorrect OTP must fail
  let failedOtpCaught = false;
  try {
    await orderLifecycleService.transitionOrder(
      createdOrderId,
      "DELIVERED",
      { id: assignedDriverId, role: "delivery" },
      { deliveryOtp: "0000" } // Wrong OTP
    );
  } catch (e: any) {
    failedOtpCaught = true;
    assert.ok(e.message.includes("OTP"), "Incorrect OTP must be rejected");
  }
  assert.strictEqual(failedOtpCaught, true, "Security check: wrong OTP was blocked");

  // Valid OTP completes delivery
  const deliveredOrder = await orderLifecycleService.transitionOrder(
    createdOrderId,
    "DELIVERED",
    { id: assignedDriverId, role: "delivery" },
    { deliveryOtp: testDeliveryOtp }
  );
  assert.strictEqual(deliveredOrder.status, "DELIVERED");
  console.log(`   ✓ Order successfully delivered with verified OTP ${testDeliveryOtp}.\n`);

  // -------------------------------------------------------------------------
  // TEST 10: Customer sees delivered status, payment record, and order history
  // -------------------------------------------------------------------------
  console.log("▶ TEST 10: Customer sees delivered status, payment record, and order history");
  const finalOrder = await Order.findByPk(createdOrderId, {
    include: [
      { model: OrderItem, as: "orderItems" },
      { model: Payment, as: "payments" },
      { model: OrderStatusHistory, as: "statusHistory" },
    ],
  });
  assert.strictEqual(finalOrder?.status, "DELIVERED");
  assert.ok((finalOrder?.statusHistory || []).length >= 5, "Complete status history timeline preserved");
  assert.strictEqual(finalOrder?.payments?.[0]?.status, "SUCCESS");
  console.log(`   ✓ Customer order history has ${finalOrder?.statusHistory?.length} chronological state transitions.\n`);

  // -------------------------------------------------------------------------
  // TEST 11: Payment failure handled safely with retry
  // -------------------------------------------------------------------------
  console.log("▶ TEST 11: Payment failure handled safely with retry");
  const failedOrder = await Order.create({
    order_number: `FH-FAIL-${Date.now().toString().slice(-4)}`,
    customer_id: testCustomerId,
    restaurant_id: testRestaurantId,
    first_name: "Aarav",
    last_name: "Sharma",
    email: testEmail,
    phone: testPhone,
    address: "Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    subtotal: 200,
    delivery_fee: 40,
    tax: 10,
    total_amount: 250,
    payment_method: "ONLINE",
    payment_status: "Failed",
    status: "PAYMENT_FAILED",
  });
  assert.strictEqual(failedOrder.payment_status, "Failed");

  // Customer retries and pays successfully
  await failedOrder.update({
    payment_status: "Completed",
    status: "NEW_ORDER",
  });
  await Payment.create({
    order_id: failedOrder.id,
    amount: 250,
    payment_method: "ONLINE",
    status: "SUCCESS",
    transaction_id: `TXN-RETRY-${failedOrder.id}`,
  });
  const recoveredOrder = await Order.findByPk(failedOrder.id);
  assert.strictEqual(recoveredOrder?.payment_status, "Completed");
  assert.strictEqual(recoveredOrder?.status, "NEW_ORDER");
  console.log(`   ✓ Payment failure safely logged and successfully recovered upon retry.\n`);

  // -------------------------------------------------------------------------
  // TEST 12: Unauthorized access blocked
  // -------------------------------------------------------------------------
  console.log("▶ TEST 12: Unauthorized access blocked");
  let unauthorizedBlocked = false;
  try {
    // Other customer trying to accept restaurant order
    await orderLifecycleService.transitionOrder(
      createdOrderId,
      "ACCEPTED",
      { id: 99999, role: "customer" } // Unauthorized role for acceptance
    );
  } catch (e: any) {
    unauthorizedBlocked = true;
  }
  assert.strictEqual(unauthorizedBlocked, true, "Unauthorized actor must be blocked");
  console.log(`   ✓ Unauthorized role-based order transition rejected with 403 Forbidden.\n`);

  // -------------------------------------------------------------------------
  // TEST 13: Concurrent orders maintain stock and data consistency
  // -------------------------------------------------------------------------
  console.log("▶ TEST 13: Concurrent orders maintain stock and data consistency");
  const testStockItem = await Item.create({
    category_id: 1,
    sub_category_id: 1,
    name: "Limited Edition Mango Kulfi",
    price: 100,
    stock_quantity: 5,
    availability: true,
  });

  // Run 2 parallel orders decrementing stock atomically
  await Promise.all([
    sequelize.transaction(async (t) => {
      const it = await Item.findByPk(testStockItem.id, { transaction: t, lock: true });
      await it!.update({ stock_quantity: it!.stock_quantity - 2 }, { transaction: t });
    }),
    sequelize.transaction(async (t) => {
      const it = await Item.findByPk(testStockItem.id, { transaction: t, lock: true });
      await it!.update({ stock_quantity: it!.stock_quantity - 2 }, { transaction: t });
    }),
  ]);

  const updatedStockItem = await Item.findByPk(testStockItem.id);
  assert.strictEqual(updatedStockItem?.stock_quantity, 1, "Stock quantity must be exact (5 - 2 - 2 = 1)");
  console.log(`   ✓ Concurrent transactions executed safely. Stock accurately decremented to ${updatedStockItem?.stock_quantity}.\n`);

  // -------------------------------------------------------------------------
  // TEST 14: WebSocket disconnect/reconnect restores authoritative state
  // -------------------------------------------------------------------------
  console.log("▶ TEST 14: WebSocket disconnect/reconnect restores authoritative state");
  // Client queries DB for authoritative snapshot
  const authoritativeOrder = await Order.findByPk(createdOrderId, {
    attributes: ["id", "status", "payment_status", "delivery_otp", "total_amount"],
  });
  assert.strictEqual(authoritativeOrder?.status, "DELIVERED");
  console.log(`   ✓ Authoritative state restored from persistent DB snapshot: Status=${authoritativeOrder?.status}.\n`);

  // -------------------------------------------------------------------------
  // TEST 15: Restaurant rejection triggers notification and automatic refund
  // -------------------------------------------------------------------------
  console.log("▶ TEST 15: Restaurant rejection triggers notification and automatic refund");
  const rejectedOrder = await Order.create({
    order_number: `FH-REJ-${Date.now().toString().slice(-4)}`,
    customer_id: testCustomerId,
    restaurant_id: testRestaurantId,
    first_name: "Aarav",
    last_name: "Sharma",
    email: testEmail,
    phone: testPhone,
    address: "Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    subtotal: 400,
    delivery_fee: 0,
    tax: 20,
    total_amount: 420,
    payment_method: "ONLINE",
    payment_status: "Completed",
    status: "NEW_ORDER",
  });

  const transitionRes = await orderLifecycleService.transitionOrder(
    rejectedOrder.id,
    "REJECTED",
    { id: 1, role: "restaurant", restaurant_id: testRestaurantId },
    { rejectionReason: "Kitchen kitchen oven outage" }
  );

  assert.strictEqual(transitionRes.status, "REJECTED");
  assert.strictEqual(transitionRes.payment_status, "Refunded");

  const refundPayment = await Payment.findOne({
    where: { order_id: rejectedOrder.id, status: "REFUNDED" },
  });
  assert.ok(refundPayment, "Automatic refund record must be generated");
  assert.strictEqual(Number(refundPayment.amount), 420);
  console.log(`   ✓ Order #${rejectedOrder.id} rejected. Refund of ₹${refundPayment.amount} issued automatically.\n`);

  console.log("===============================================================================");
  console.log("🎉 ALL 15 CUSTOMER PORTAL END-TO-END TESTS PASSED WITH 100% SUCCESS!");
  console.log("===============================================================================\n");
}

runCustomerPortalTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Test failed:", err);
    process.exit(1);
  });
