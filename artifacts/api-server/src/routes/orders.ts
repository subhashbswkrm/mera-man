import { Router } from "express";
import { db } from "@workspace/db";
import {
  ordersTable,
  orderItemsTable,
  orderTrackingTable,
  cartItemsTable,
  addressesTable,
  productsTable,
  notificationsTable,
} from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 900000) + 100000;
  return `EVT-${year}-${rand}`;
}

async function formatOrder(order: typeof ordersTable.$inferSelect) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotal: Number(order.subtotal),
    discount: Number(order.discount),
    taxes: Number(order.taxes),
    total: Number(order.total),
    eventDate: order.eventDate,
    createdAt: order.createdAt,
    items: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productImage: i.productImage,
      unitPrice: Number(i.unitPrice),
      quantity: i.quantity,
      subtotal: Number(i.subtotal),
    })),
  };
}

router.get("/orders", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.userId, session.id))
      .orderBy(desc(ordersTable.createdAt));

    res.json(await Promise.all(orders.map(formatOrder)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.id, req.params.id), eq(ordersTable.userId, session.id)))
      .limit(1);

    if (!order) return res.status(404).json({ error: "Order not found" });

    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    const tracking = await db
      .select()
      .from(orderTrackingTable)
      .where(eq(orderTrackingTable.orderId, order.id))
      .orderBy(orderTrackingTable.timestamp);

    const [address] = order.addressId
      ? await db.select().from(addressesTable).where(eq(addressesTable.id, order.addressId)).limit(1)
      : [null];

    res.json({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      taxes: Number(order.taxes),
      total: Number(order.total),
      eventDate: order.eventDate,
      specialInstructions: order.specialInstructions,
      paymentMethod: order.paymentMethod,
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: order.razorpayPaymentId,
      createdAt: order.createdAt,
      items: items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        productImage: i.productImage,
        unitPrice: Number(i.unitPrice),
        quantity: i.quantity,
        subtotal: Number(i.subtotal),
      })),
      tracking: tracking.map((t) => ({ id: t.id, status: t.status, message: t.message, timestamp: t.timestamp })),
      address,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { addressId, eventDate, couponCode, specialInstructions } = req.body;

    const cartItems = await db
      .select()
      .from(cartItemsTable)
      .where(eq(cartItemsTable.userId, session.id));

    if (!cartItems.length) return res.status(400).json({ error: "Cart is empty" });

    const products = await Promise.all(
      cartItems.map((item) =>
        db.select().from(productsTable).where(eq(productsTable.id, item.productId!)).limit(1)
      )
    );

    let subtotal = 0;
    const orderItems = cartItems.map((item, i) => {
      const product = products[i][0];
      const price = product.discountedPrice ? Number(product.discountedPrice) : Number(product.price);
      const itemSubtotal = price * item.quantity;
      subtotal += itemSubtotal;
      return {
        productId: product.id,
        productName: product.name,
        productImage: ((product.images as string[]) || [])[0] || null,
        unitPrice: String(price),
        quantity: item.quantity,
        subtotal: String(itemSubtotal),
      };
    });

    const orderNumber = generateOrderNumber();
    const razorpayOrderId = `rzp_sim_${Date.now()}`;

    const [newOrder] = await db
      .insert(ordersTable)
      .values({
        orderNumber,
        userId: session.id,
        addressId: addressId || null,
        subtotal: String(subtotal),
        discount: "0",
        taxes: "0",
        total: String(subtotal),
        status: "pending",
        paymentStatus: "unpaid",
        razorpayOrderId,
        eventDate: eventDate || null,
        specialInstructions: specialInstructions || null,
      })
      .returning();

    await db.insert(orderItemsTable).values(orderItems.map((i) => ({ ...i, orderId: newOrder.id })));

    await db.insert(orderTrackingTable).values({
      orderId: newOrder.id,
      status: "pending",
      message: "Order placed successfully",
      updatedBy: "system",
    });

    res.status(201).json({
      orderId: newOrder.id,
      razorpayOrderId,
      amount: subtotal,
      currency: "INR",
      orderNumber,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders/verify-payment", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { orderId } = req.body;

    const [order] = await db
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.id, orderId), eq(ordersTable.userId, session.id)))
      .limit(1);

    if (!order) return res.status(404).json({ error: "Order not found" });

    await db
      .update(ordersTable)
      .set({ status: "confirmed", paymentStatus: "paid", paymentMethod: "razorpay", updatedAt: new Date() })
      .where(eq(ordersTable.id, orderId));

    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, session.id));

    await db.insert(orderTrackingTable).values({
      orderId,
      status: "confirmed",
      message: "Order confirmed and payment received",
      updatedBy: "system",
    });

    await db.insert(notificationsTable).values({
      userId: session.id,
      title: "Order Confirmed!",
      body: `Your booking #${order.orderNumber} is confirmed. Our team will contact you within 2 hours.`,
      type: "order",
      link: `/profile/orders/${orderId}`,
    });

    res.json({ success: true, orderNumber: order.orderNumber });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/orders/:id/cancel", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.id, req.params.id), eq(ordersTable.userId, session.id)))
      .limit(1);

    if (!order) return res.status(404).json({ error: "Order not found" });
    if (!["pending", "confirmed"].includes(order.status)) {
      return res.status(400).json({ error: "Order cannot be cancelled at this stage" });
    }

    await db
      .update(ordersTable)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(ordersTable.id, req.params.id));

    await db.insert(orderTrackingTable).values({
      orderId: req.params.id,
      status: "cancelled",
      message: "Order cancelled by customer",
      updatedBy: session.id,
    });

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
