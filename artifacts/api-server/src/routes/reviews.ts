import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, ordersTable, orderItemsTable, profilesTable } from "@workspace/db";
import { eq, and, desc, asc, avg, count } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

router.get("/reviews/product/:productId", async (req, res) => {
  try {
    const { sort = "recent", page = "1" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limit = 5;
    const offset = (pageNum - 1) * limit;

    let orderBy;
    switch (sort) {
      case "helpful": orderBy = desc(reviewsTable.helpfulCount); break;
      case "highest": orderBy = desc(reviewsTable.rating); break;
      case "lowest": orderBy = asc(reviewsTable.rating); break;
      default: orderBy = desc(reviewsTable.createdAt);
    }

    const reviews = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, req.params.productId))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, req.params.productId));

    const [ratingData] = await db
      .select({ avgRating: avg(reviewsTable.rating) })
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, req.params.productId));

    const enrichedReviews = await Promise.all(
      reviews.map(async (r) => {
        const [profile] = await db
          .select({ fullName: profilesTable.fullName, avatarUrl: profilesTable.avatarUrl })
          .from(profilesTable)
          .where(eq(profilesTable.id, r.userId!))
          .limit(1);
        return {
          id: r.id,
          productId: r.productId,
          userId: r.userId,
          rating: r.rating,
          title: r.title,
          body: r.body,
          images: (r.images as string[]) || [],
          isVerifiedPurchase: r.isVerifiedPurchase,
          helpfulCount: r.helpfulCount,
          createdAt: r.createdAt,
          userName: profile?.fullName || "Anonymous",
          userAvatar: profile?.avatarUrl,
        };
      })
    );

    const ratingBreakdown: Record<string, number> = { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 };
    for (const r of reviews) {
      const key = String(r.rating);
      if (ratingBreakdown[key] !== undefined) ratingBreakdown[key]++;
    }

    res.json({
      reviews: enrichedReviews,
      total: Number(total),
      avgRating: ratingData.avgRating ? Number(Number(ratingData.avgRating).toFixed(1)) : null,
      ratingBreakdown,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/reviews/eligibility", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.json({ eligible: false, alreadyReviewed: false });

  try {
    const { productId } = req.query as { productId: string };

    const completedOrders = await db
      .select({ orderId: orderItemsTable.orderId })
      .from(orderItemsTable)
      .innerJoin(ordersTable, eq(ordersTable.id, orderItemsTable.orderId))
      .where(
        and(
          eq(orderItemsTable.productId, productId),
          eq(ordersTable.userId, session.id),
          eq(ordersTable.status, "completed")
        )
      )
      .limit(1);

    if (!completedOrders.length) {
      return res.json({ eligible: false, alreadyReviewed: false });
    }

    const orderId = completedOrders[0].orderId!;

    const existingReview = await db
      .select()
      .from(reviewsTable)
      .where(
        and(
          eq(reviewsTable.productId, productId),
          eq(reviewsTable.userId, session.id),
          eq(reviewsTable.orderId, orderId)
        )
      )
      .limit(1);

    res.json({
      eligible: !existingReview.length,
      alreadyReviewed: existingReview.length > 0,
      orderId,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/reviews", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { productId, orderId, rating, title, body, images } = req.body;

    await db.insert(reviewsTable).values({
      productId,
      userId: session.id,
      orderId,
      rating,
      title,
      body,
      images: images || [],
      isVerifiedPurchase: true,
    });

    res.status(201).json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
