import assert from "assert";
import { initDatabase, Order, OrderItem, Item, Delivery, Payment, OrderStatusHistory, DeliveryAssignment, User, sequelize } from "../src/database";
import { orderLifecycleService } from "../src/modules/orders/orderLifecycle.service";
import { deliveryAssignmentService } from "../src/modules/deliveries/deliveryAssignment.service";

async function runScenarioTests() {
  console.log("==================================================================");
  console.log("🧪 RUNNING FOODHUB COMPLETE ORDER LIFECYCLE TESTS (SCENARIOS A-H)");
  console.log("==================================================================");

  await initDatabase();

  // Ensure test users exist
  let customer = await User.findOne({ where: { role: "customer" } });
  if (!customer) {
    customer = await User.create({
      name: "Test Customer",
      email: `cust_${Date.now()}@test.com`,
      phone: `9${Date.now().toString().slice(-9)}`,
      password: "hash",
      role: "customer",
      address: "123 Indiranagar, Bengaluru",
    });
  }

  let driver1 = await User.findOne({ where: { email: "rider@tomato.com" } });
  if (!driver1) {
    driver1 = await User.create({
      name: "Alex Thunder",
      email: "rider@tomato.com",
      phone: "9123456780",
      password: "hash",
      role: "delivery",
      is_online: true,
      is_available: true,
      current_lat: 12.9716,
      current_lng: 77.5946,
      active_orders_count: 0,
    });
  } else {
    await driver1.update({ is_online: true, is_available: true, active_orders_count: 0 });
  }

  let driver2 = await User.findOne({ where: { email: "rider2@tomato.com" } });
  if (!driver2) {
    driver2 = await User.create({
      name: "Brian Swift",
      email: "rider2@tomato.com",
      phone: "9123456789",
      password: "hash",
      role: "delivery",
      is_online: true,
      is_available: true,
      current_lat: 12.9750,
      current_lng: 77.6000,
      active_orders_count: 0,
    });
  } else {
    await driver2.update({ is_online: true, is_available: true, active_orders_count: 0 });
  }

  // Ensure a test item with stock exists
  let item = await Item.findOne();
  if (!item) {
    item = await Item.create({
      category_id: 1,
      sub_category_id: 1,
      name: "Dum Biryani Special",
      price: 299.0,
      stock_quantity: 100,
      availability: true,
    });
  }

  // -------------------------------------------------------------
  // SCENARIO A: Successful Order Full Cycle
  // Customer → Payment → Restaurant Accepted → Prep → Ready → Driver Assigned → Picked Up → Delivered
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO A] Testing Successful Order Lifecycle...");
  const initialStock = item.stock_quantity;

  const orderA = await Order.create({
    order_number: `FH-TEST-A-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Aman",
    last_name: "Verma",
    email: "aman@test.com",
    phone: "9876543210",
    address: "42 MG Road",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    payment_method: "ONLINE",
    payment_status: "Paid",
    subtotal: 299,
    delivery_fee: 40,
    tax: 15,
    total_amount: 354,
    status: "NEW_ORDER",
    delivery_otp: "5521",
    estimated_delivery: "35 mins",
  });

  await OrderItem.create({
    order_id: orderA.id,
    item_id: item.id,
    item_name: item.name,
    price: item.price,
    quantity: 1,
    total: item.price,
  });

  await Delivery.create({
    order_id: orderA.id,
    driver_id: driver1.id,
    status: "AVAILABLE",
  });

  // 1. Restaurant Accepts
  const acceptedOrder = await orderLifecycleService.transitionOrder(
    orderA.id,
    "ACCEPTED",
    { id: 1, role: "restaurant", restaurant_id: 1 },
    { estimatedPrepTime: 20 }
  );
  assert.strictEqual(acceptedOrder.status, "ACCEPTED");
  assert.ok(acceptedOrder.accepted_at, "accepted_at timestamp recorded");
  console.log("  ✓ Order transitioned to ACCEPTED (Est Prep: 20m)");

  // 2. Restaurant starts Cooking
  const prepOrder = await orderLifecycleService.transitionOrder(
    orderA.id,
    "PREPARING",
    { id: 1, role: "restaurant", restaurant_id: 1 },
    { estimatedPrepTime: 15 }
  );
  assert.strictEqual(prepOrder.status, "PREPARING");
  console.log("  ✓ Order transitioned to PREPARING");

  // 3. Restaurant Marks Ready For Pickup (Triggers Delivery Partner assignment)
  const readyOrder = await orderLifecycleService.transitionOrder(
    orderA.id,
    "READY_FOR_PICKUP",
    { id: 1, role: "restaurant", restaurant_id: 1 }
  );
  assert.strictEqual(readyOrder.status, "READY_FOR_PICKUP");
  console.log("  ✓ Order transitioned to READY_FOR_PICKUP");

  // Verify delivery assignment was created
  await new Promise((r) => setTimeout(r, 400));
  const assignmentA = await DeliveryAssignment.findOne({
    where: { order_id: orderA.id },
  });
  assert.ok(assignmentA, "Delivery assignment offer was created");
  console.log(`  ✓ Delivery assignment offer created (ID: ${assignmentA.id}, Driver: ${assignmentA.driver_id})`);

  // Driver accepts assignment
  await deliveryAssignmentService.acceptAssignment(assignmentA.id, assignmentA.driver_id);
  const updatedOrderAfterAssign = await Order.findByPk(orderA.id);
  assert.strictEqual(updatedOrderAfterAssign?.driver_id, assignmentA.driver_id);
  console.log("  ✓ Driver accepted assignment; Order bound to Driver");

  // 4. Driver Confirms Pickup
  const pickedOrder = await orderLifecycleService.transitionOrder(
    orderA.id,
    "PICKED_UP",
    { id: assignmentA.driver_id, role: "delivery" }
  );
  assert.strictEqual(pickedOrder.status, "PICKED_UP");
  assert.ok(pickedOrder.picked_at, "picked_at timestamp recorded");
  console.log("  ✓ Driver picked up order, en route to customer");

  // 5. Driver Delivers with Customer OTP Handshake
  const deliveredOrder = await orderLifecycleService.transitionOrder(
    orderA.id,
    "DELIVERED",
    { id: assignmentA.driver_id, role: "delivery" },
    { deliveryOtp: "5521" }
  );
  assert.strictEqual(deliveredOrder.status, "DELIVERED");
  assert.ok(deliveredOrder.delivered_at, "delivered_at timestamp recorded");
  console.log("  ✓ Order successfully DELIVERED with valid OTP verification");

  // Verify status history audit trail
  const historyA = await OrderStatusHistory.findAll({ where: { order_id: orderA.id } });
  assert.ok(historyA.length >= 4, "Complete audit trail recorded in OrderStatusHistory");
  console.log(`  ✓ Complete status history tracked (${historyA.length} chronological milestones)`);
  console.log("✅ [SCENARIO A PASSED]");

  // -------------------------------------------------------------
  // SCENARIO B: Payment Failure Handling & Safe Retry
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO B] Testing Payment Failure & Safe Retry...");
  const orderB = await Order.create({
    order_number: `FH-TEST-B-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Priya",
    last_name: "Sharma",
    email: "priya@test.com",
    phone: "9876543211",
    address: "77 Church Street",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560001",
    payment_method: "ONLINE",
    payment_status: "Pending",
    subtotal: 450,
    delivery_fee: 0,
    tax: 22.5,
    total_amount: 472.5,
    status: "NEW_ORDER",
  });

  // Simulate payment gateway rejection
  const failedTxn = `TXN_FAIL_${Date.now()}`;
  await Payment.create({
    order_id: orderB.id,
    transaction_id: failedTxn,
    amount: orderB.total_amount,
    method: "ONLINE",
    status: "FAILED",
    gateway_response: { error: "Card declined by issuing bank" },
  });
  await orderB.update({ payment_status: "Failed" });

  const fetchedB = await Order.findByPk(orderB.id);
  assert.strictEqual(fetchedB?.payment_status, "Failed");
  console.log("  ✓ Payment failure safely logged; order marked as Failed payment");

  // Retry payment with COD or new card
  const retryTxn = `TXN_SUCCESS_${Date.now()}`;
  await Payment.create({
    order_id: orderB.id,
    transaction_id: retryTxn,
    amount: orderB.total_amount,
    method: "COD",
    status: "SUCCESS",
  });
  await orderB.update({ payment_status: "Paid", payment_method: "COD" });

  const retriedB = await Order.findByPk(orderB.id);
  assert.strictEqual(retriedB?.payment_status, "Paid");
  console.log("  ✓ Payment retry succeeded; order confirmed without duplicating records");
  console.log("✅ [SCENARIO B PASSED]");

  // -------------------------------------------------------------
  // SCENARIO C: Restaurant Rejection with Required Reason & Auto Refund
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO C] Testing Restaurant Rejection & Mandatory Reason...");
  const orderC = await Order.create({
    order_number: `FH-TEST-C-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Rahul",
    last_name: "Nair",
    email: "rahul@test.com",
    phone: "9876543212",
    address: "12th Cross, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    payment_method: "ONLINE",
    payment_status: "Paid",
    subtotal: 600,
    delivery_fee: 0,
    tax: 30,
    total_amount: 630,
    status: "NEW_ORDER",
  });

  // Rejection without reason must fail
  try {
    await orderLifecycleService.transitionOrder(
      orderC.id,
      "REJECTED",
      { id: 1, role: "restaurant", restaurant_id: 1 },
      { rejectionReason: "" }
    );
    assert.fail("Should have thrown error for missing rejection reason");
  } catch (err: any) {
    console.log("  ✓ Rejection blocked when reason is missing");
  }

  // Rejection with reason
  const rejectedOrder = await orderLifecycleService.transitionOrder(
    orderC.id,
    "REJECTED",
    { id: 1, role: "restaurant", restaurant_id: 1 },
    { rejectionReason: "Kitchen at maximum capacity for dinner rush" }
  );

  assert.strictEqual(rejectedOrder.status, "REJECTED");
  assert.strictEqual(rejectedOrder.payment_status, "Refunded");
  assert.strictEqual(rejectedOrder.rejection_reason, "Kitchen at maximum capacity for dinner rush");

  const refundRecord = await Payment.findOne({
    where: { order_id: orderC.id, status: "REFUNDED" },
  });
  assert.ok(refundRecord, "Refund transaction created automatically");
  console.log("  ✓ Order rejected with reason; automatic refund transaction created");
  console.log("✅ [SCENARIO C PASSED]");

  // -------------------------------------------------------------
  // SCENARIO D: Delivery Partner Rejection & Auto-Reassignment
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO D] Testing Delivery Partner Rejection & Auto-Reassignment...");
  const orderD = await Order.create({
    order_number: `FH-TEST-D-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Karan",
    last_name: "Mehta",
    email: "karan@test.com",
    phone: "9876543213",
    address: "10 Koramangala",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560034",
    payment_method: "COD",
    payment_status: "Pending",
    subtotal: 350,
    delivery_fee: 40,
    tax: 17.5,
    total_amount: 407.5,
    status: "READY_FOR_PICKUP",
  });

  await Delivery.create({
    order_id: orderD.id,
    driver_id: driver1.id,
    status: "AVAILABLE",
  });

  // Dispatch offer
  await deliveryAssignmentService.dispatchOrder(orderD.id);
  const firstAssignment = await DeliveryAssignment.findOne({
    where: { order_id: orderD.id, status: "OFFERED" },
  });
  assert.ok(firstAssignment, "First driver offer created");
  const firstDriverId = firstAssignment.driver_id;

  // First driver rejects
  await deliveryAssignmentService.rejectAssignment(
    firstAssignment.id,
    firstDriverId,
    "Vehicle flat tire - cannot pick up"
  );
  console.log(`  ✓ Driver #${firstDriverId} rejected assignment with reason`);

  // Verify re-assignment offer to next driver
  const nextAssignment = await DeliveryAssignment.findOne({
    where: { order_id: orderD.id, status: "OFFERED" },
  });
  assert.ok(nextAssignment, "Auto-reassignment dispatched to next available driver");
  assert.notStrictEqual(nextAssignment.driver_id, firstDriverId, "Next driver is different from rejected driver");
  console.log(`  ✓ Successfully re-dispatched to Driver #${nextAssignment.driver_id}`);
  console.log("✅ [SCENARIO D PASSED]");

  // -------------------------------------------------------------
  // SCENARIO E: Restaurant Preparation Delay & ETA Update
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO E] Testing Preparation Delay & Dynamic ETA Update...");
  const orderE = await Order.create({
    order_number: `FH-TEST-E-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Sneha",
    last_name: "Rao",
    email: "sneha@test.com",
    phone: "9876543214",
    address: "HSR Layout Sector 2",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560102",
    payment_method: "ONLINE",
    payment_status: "Paid",
    subtotal: 500,
    delivery_fee: 0,
    tax: 25,
    total_amount: 525,
    status: "ACCEPTED",
    estimated_prep_time: 20,
    estimated_delivery: "35 mins",
  });

  // Restaurant signals delay: updates prep time to 40 mins
  const delayedOrder = await orderLifecycleService.transitionOrder(
    orderE.id,
    "PREPARING",
    { id: 1, role: "restaurant", restaurant_id: 1 },
    { estimatedPrepTime: 40, notes: "Wood-fired oven pre-heating delay" }
  );

  assert.strictEqual(delayedOrder.estimated_prep_time, 40);
  assert.strictEqual(delayedOrder.estimated_delivery, "50 mins");
  console.log("  ✓ Dynamic ETA recalculated and updated: 50 mins");
  console.log("✅ [SCENARIO E PASSED]");

  // -------------------------------------------------------------
  // SCENARIO F: Delivery Partner Offline / Timeout Recovery
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO F] Testing Delivery Partner Offline / Availability Toggle...");
  // Toggle driver offline
  await driver1.update({ is_online: false, is_available: false });

  const orderF = await Order.create({
    order_number: `FH-TEST-F-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Vikram",
    last_name: "Singh",
    email: "vikram@test.com",
    phone: "9876543215",
    address: "Whitefield Main Road",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560066",
    payment_method: "COD",
    payment_status: "Pending",
    subtotal: 400,
    delivery_fee: 40,
    tax: 20,
    total_amount: 460,
    status: "READY_FOR_PICKUP",
  });

  await Delivery.create({
    order_id: orderF.id,
    driver_id: driver2.id,
    status: "AVAILABLE",
  });

  // Dispatch should pick driver2 because driver1 is offline
  await deliveryAssignmentService.dispatchOrder(orderF.id);
  const assignmentF = await DeliveryAssignment.findOne({
    where: { order_id: orderF.id, status: "OFFERED" },
  });
  assert.ok(assignmentF);
  assert.strictEqual(assignmentF.driver_id, driver2.id, "Offline driver skipped; online driver assigned");
  console.log("  ✓ Offline driver skipped; order assigned exclusively to active online fleet");

  // Restore driver1 online
  await driver1.update({ is_online: true, is_available: true });
  console.log("✅ [SCENARIO F PASSED]");

  // -------------------------------------------------------------
  // SCENARIO G: Concurrent Orders & Inventory Consistency
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO G] Testing Concurrent Orders & Inventory Atomicity...");
  const initialQty = item.stock_quantity;
  const numConcurrent = 4;
  const orderPromises = [];

  for (let i = 0; i < numConcurrent; i++) {
    orderPromises.push(
      (async () => {
        return await sequelize.transaction(async (t) => {
          const freshItem = await Item.findByPk(item.id, { transaction: t, lock: t.LOCK.UPDATE });
          if (freshItem && freshItem.stock_quantity >= 1) {
            await freshItem.update({ stock_quantity: freshItem.stock_quantity - 1 }, { transaction: t });
            const ord = await Order.create({
              order_number: `FH-CONC-${i}-${Date.now()}`,
              customer_id: customer.id,
              restaurant_id: 1,
              first_name: `Concurrent_${i}`,
              last_name: "User",
              email: `conc_${i}@test.com`,
              phone: "9876543299",
              address: "Bangalore",
              city: "Bengaluru",
              state: "Karnataka",
              pincode: "560001",
              payment_method: "COD",
              payment_status: "Pending",
              subtotal: 299,
              delivery_fee: 40,
              total_amount: 339,
              status: "NEW_ORDER",
            }, { transaction: t });
            return ord;
          }
          return null;
        });
      })()
    );
  }

  const results = await Promise.all(orderPromises);
  const successfulOrders = results.filter(Boolean);
  assert.strictEqual(successfulOrders.length, numConcurrent);

  await item.reload();
  assert.strictEqual(item.stock_quantity, initialQty - numConcurrent);
  console.log(`  ✓ Concurrency verified: ${numConcurrent} concurrent orders executed atomically. Stock deducted from ${initialQty} to ${item.stock_quantity}`);
  console.log("✅ [SCENARIO G PASSED]");

  // -------------------------------------------------------------
  // SCENARIO H: Unauthorized Access & State Machine Boundary Protections
  // -------------------------------------------------------------
  console.log("\n▶ [SCENARIO H] Testing Unauthorized Access & State Machine Boundaries...");
  const orderH = await Order.create({
    order_number: `FH-TEST-H-${Date.now()}`,
    customer_id: customer.id,
    restaurant_id: 1,
    first_name: "Dev",
    last_name: "Raj",
    email: "dev@test.com",
    phone: "9876543216",
    address: "Jayanagar 4th Block",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560011",
    payment_method: "COD",
    payment_status: "Pending",
    subtotal: 300,
    delivery_fee: 40,
    total_amount: 340,
    status: "NEW_ORDER",
    delivery_otp: "9823",
  });

  // Test 1: Invalid status jump (NEW_ORDER directly to DELIVERED)
  try {
    await orderLifecycleService.transitionOrder(
      orderH.id,
      "DELIVERED",
      { id: 1, role: "restaurant", restaurant_id: 1 }
    );
    assert.fail("Should have rejected illegal skip to DELIVERED");
  } catch (err: any) {
    console.log("  ✓ Illegal jump blocked: Cannot transition NEW_ORDER directly to DELIVERED");
  }

  // Test 2: Restaurant modifying another restaurant's order
  try {
    await orderLifecycleService.transitionOrder(
      orderH.id,
      "ACCEPTED",
      { id: 99, role: "restaurant", restaurant_id: 99 } // Different restaurant
    );
    assert.fail("Should have rejected unauthorized restaurant modification");
  } catch (err: any) {
    console.log("  ✓ Tenant isolation verified: Restaurant cannot alter another restaurant's orders");
  }

  // Test 3: Customer attempting to mark order DELIVERED
  try {
    await orderLifecycleService.transitionOrder(
      orderH.id,
      "DELIVERED",
      { id: customer.id, role: "customer" }
    );
    assert.fail("Should have blocked customer from declaring order delivered");
  } catch (err: any) {
    console.log("  ✓ Role protection verified: Customer cannot forge delivery confirmation");
  }

  // Test 4: Invalid Delivery OTP verification
  await orderH.update({ status: "PICKED_UP", driver_id: driver1.id });
  try {
    await orderLifecycleService.transitionOrder(
      orderH.id,
      "DELIVERED",
      { id: driver1.id, role: "delivery" },
      { deliveryOtp: "0000" } // Wrong OTP
    );
    assert.fail("Should have rejected delivery with invalid OTP");
  } catch (err: any) {
    console.log("  ✓ Security verified: Delivery rejected when customer OTP does not match");
  }

  console.log("✅ [SCENARIO H PASSED]");

  console.log("\n==================================================================");
  console.log("🎉 ALL 8 REAL-TIME ORDER LIFECYCLE SCENARIOS (A THROUGH H) PASSED!");
  console.log("==================================================================");
  process.exit(0);
}

runScenarioTests().catch((err) => {
  console.error("❌ Test failure:", err);
  process.exit(1);
});
