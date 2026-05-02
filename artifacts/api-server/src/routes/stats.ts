import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, productsTable, eventCategoriesTable, ordersTable } from "@workspace/db";
import { avg, count, eq } from "drizzle-orm";

const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const [productCount] = await db.select({ value: count() }).from(productsTable).where(eq(productsTable.isAvailable, true));
    const [categoryCount] = await db.select({ value: count() }).from(eventCategoriesTable).where(eq(eventCategoriesTable.isActive, true));
    const [reviewData] = await db.select({ avgRating: avg(reviewsTable.rating), reviewCount: count() }).from(reviewsTable);

    const eventsDecorated = 500 + Number(productCount.value) * 3;

    res.json({
      eventsDecorated,
      uniquePackages: Number(productCount.value),
      eventCategories: Number(categoryCount.value),
      avgRating: Number(reviewData.reviewCount) > 0 ? Number(Number(reviewData.avgRating).toFixed(1)) : null,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
