import { Router } from "express";
import { db } from "@workspace/db";
import {
  ordersTable,
  orderItemsTable,
  orderTrackingTable,
  productsTable,
  eventCategoriesTable,
  couponsTable,
  reviewsTable,
  profilesTable,
  notificationsTable,
} from "@workspace/db";
import { eq, desc, count, sum, and, gte, sql } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

function adminGuard(req: any, res: any, next: any) {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });
  if (session.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  next();
}

router.use(adminGuard);

router.get("/admin/stats", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [ordersToday] = await db.select({ value: count() }).from(ordersTable).where(gte(ordersTable.createdAt, today));
    const [ordersWeek] = await db.select({ value: count() }).from(ordersTable).where(gte(ordersTable.createdAt, weekAgo));
    const [ordersMonth] = await db.select({ value: count() }).from(ordersTable).where(gte(ordersTable.createdAt, monthAgo));
    const [pendingOrders] = await db.select({ value: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));
    const [revenue] = await db.select({ total: sum(ordersTable.total) }).from(ordersTable).where(eq(ordersTable.paymentStatus, "paid"));
    const [revenueMonth] = await db.select({ total: sum(ordersTable.total) }).from(ordersTable)
      .where(and(eq(ordersTable.paymentStatus, "paid"), gte(ordersTable.createdAt, monthAgo)));
    const [newUsers] = await db.select({ value: count() }).from(profilesTable).where(gte(profilesTable.createdAt, weekAgo));
    const [totalProducts] = await db.select({ value: count() }).from(productsTable);
    const [totalCategories] = await db.select({ value: count() }).from(eventCategoriesTable);

    res.json({
      totalOrdersToday: Number(ordersToday.value),
      totalOrdersWeek: Number(ordersWeek.value),
      totalOrdersMonth: Number(ordersMonth.value),
      revenueTotal: Number(revenue.total) || 0,
      revenueMonth: Number(revenueMonth.total) || 0,
      newUsersWeek: Number(newUsers.value),
      pendingOrders: Number(pendingOrders.value),
      totalProducts: Number(totalProducts.value),
      totalCategories: Number(totalCategories.value),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/orders", async (req, res) => {
  try {
    const { status, page = "1" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limit = 20;
    const offset = (pageNum - 1) * limit;

    const conditions = status ? [eq(ordersTable.status, status)] : [];

    const orders = await db
      .select()
      .from(ordersTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(ordersTable.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db.select({ total: count() }).from(ordersTable)
      .where(conditions.length ? and(...conditions) : undefined);

    const enriched = await Promise.all(
      orders.map(async (order) => {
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
            id: i.id, productId: i.productId, productName: i.productName, productImage: i.productImage,
            unitPrice: Number(i.unitPrice), quantity: i.quantity, subtotal: Number(i.subtotal),
          })),
        };
      })
    );

    res.json({ orders: enriched, total: Number(total), page: pageNum, totalPages: Math.ceil(Number(total) / limit) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/orders/:id/status", async (req, res) => {
  try {
    const { status, message } = req.body;

    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, req.params.id)).limit(1);
    if (!order) return res.status(404).json({ error: "Order not found" });

    await db.update(ordersTable).set({ status, updatedAt: new Date() }).where(eq(ordersTable.id, req.params.id));
    await db.insert(orderTrackingTable).values({
      orderId: req.params.id, status,
      message: message || `Order status updated to ${status}`,
      updatedBy: "admin",
    });

    if (order.userId) {
      await db.insert(notificationsTable).values({
        userId: order.userId, title: "Order Update",
        body: `Your order #${order.orderNumber} status has been updated to ${status}.`,
        type: "order", link: `/profile/orders/${order.id}`,
      });
    }

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/products", async (req, res) => {
  try {
    const products = await db.select().from(productsTable).orderBy(desc(productsTable.createdAt));
    const enriched = await Promise.all(
      products.map(async (p) => {
        const [cat] = await db.select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
          .from(eventCategoriesTable).where(eq(eventCategoriesTable.id, p.categoryId!)).limit(1);
        return {
          id: p.id, categoryId: p.categoryId, name: p.name, description: p.description,
          shortDescription: p.shortDescription, price: Number(p.price),
          discountedPrice: p.discountedPrice ? Number(p.discountedPrice) : null,
          images: (p.images as string[]) || [], tags: (p.tags as string[]) || [],
          includes: (p.includes as string[]) || [], durationHours: p.durationHours,
          isAvailable: p.isAvailable, stockCount: p.stockCount, createdAt: p.createdAt,
          categoryName: cat?.name, categorySlug: cat?.slug,
        };
      })
    );
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/products", async (req, res) => {
  try {
    const { categoryId, name, description, shortDescription, price, discountedPrice, images, tags, includes, durationHours, isAvailable, stockCount } = req.body;
    const [product] = await db.insert(productsTable).values({
      categoryId, name, description, shortDescription,
      price: String(price), discountedPrice: discountedPrice ? String(discountedPrice) : null,
      images: images || [], tags: tags || [], includes: includes || [],
      durationHours, isAvailable: isAvailable !== false, stockCount: stockCount || 99,
    }).returning();
    res.status(201).json(product);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/products/:id", async (req, res) => {
  try {
    const { name, description, shortDescription, price, discountedPrice, images, tags, includes, durationHours, isAvailable, stockCount, categoryId } = req.body;
    await db.update(productsTable).set({
      name, description, shortDescription, categoryId,
      price: price ? String(price) : undefined,
      discountedPrice: discountedPrice ? String(discountedPrice) : null,
      images: images || [], tags: tags || [], includes: includes || [],
      durationHours, isAvailable, stockCount,
    }).where(eq(productsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/products/:id", async (req, res) => {
  try {
    await db.update(productsTable).set({ isAvailable: false }).where(eq(productsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/categories", async (req, res) => {
  try {
    const categories = await db.select().from(eventCategoriesTable).orderBy(eventCategoriesTable.displayOrder);
    res.json(categories);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/categories", async (req, res) => {
  try {
    const { slug, name, description, coverImageUrl, displayOrder, isActive } = req.body;
    const [category] = await db.insert(eventCategoriesTable).values({ slug, name, description, coverImageUrl, displayOrder, isActive: isActive !== false }).returning();
    res.status(201).json(category);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/categories/:id", async (req, res) => {
  try {
    const { name, description, coverImageUrl, displayOrder, isActive } = req.body;
    await db.update(eventCategoriesTable).set({ name, description, coverImageUrl, displayOrder, isActive }).where(eq(eventCategoriesTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/coupons", async (req, res) => {
  try {
    const coupons = await db.select().from(couponsTable);
    res.json(coupons.map((c) => ({ ...c, discountValue: Number(c.discountValue), minOrderAmount: Number(c.minOrderAmount) })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/coupons", async (req, res) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxUses, validFrom, validUntil, isActive } = req.body;
    const [coupon] = await db.insert(couponsTable).values({
      code: code.toUpperCase(), discountType, discountValue: String(discountValue),
      minOrderAmount: minOrderAmount ? String(minOrderAmount) : "0",
      maxUses, validFrom: validFrom ? new Date(validFrom) : null,
      validUntil: validUntil ? new Date(validUntil) : null, isActive: isActive !== false,
    }).returning();
    res.status(201).json(coupon);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/reviews", async (req, res) => {
  try {
    const reviews = await db.select().from(reviewsTable).orderBy(desc(reviewsTable.createdAt));
    const enriched = await Promise.all(reviews.map(async (r) => {
      const [profile] = await db.select({ fullName: profilesTable.fullName, avatarUrl: profilesTable.avatarUrl })
        .from(profilesTable).where(eq(profilesTable.id, r.userId!)).limit(1);
      return { ...r, images: (r.images as string[]) || [], userName: profile?.fullName, userAvatar: profile?.avatarUrl };
    }));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/reviews/:id", async (req, res) => {
  try {
    await db.delete(reviewsTable).where(eq(reviewsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
