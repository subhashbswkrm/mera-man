import { Router } from "express";
import { db } from "@workspace/db";
import { wishlistItemsTable, productsTable, eventCategoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

router.get("/wishlist", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.json([]);

  try {
    const items = await db
      .select()
      .from(wishlistItemsTable)
      .where(eq(wishlistItemsTable.userId, session.id))
      .orderBy(wishlistItemsTable.addedAt);

    const enriched = await Promise.all(
      items.map(async (item) => {
        const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId!)).limit(1);
        const [category] = product
          ? await db
              .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
              .from(eventCategoriesTable)
              .where(eq(eventCategoriesTable.id, product.categoryId!))
              .limit(1)
          : [null];
        return {
          id: item.id,
          productId: item.productId,
          addedAt: item.addedAt,
          product: product
            ? {
                id: product.id,
                categoryId: product.categoryId,
                name: product.name,
                shortDescription: product.shortDescription,
                price: Number(product.price),
                discountedPrice: product.discountedPrice ? Number(product.discountedPrice) : null,
                images: (product.images as string[]) || [],
                tags: (product.tags as string[]) || [],
                includes: (product.includes as string[]) || [],
                isAvailable: product.isAvailable,
                categoryName: category?.name,
                categorySlug: category?.slug,
              }
            : null,
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/wishlist", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { productId } = req.body;
    const existing = await db
      .select()
      .from(wishlistItemsTable)
      .where(and(eq(wishlistItemsTable.userId, session.id), eq(wishlistItemsTable.productId, productId)))
      .limit(1);

    if (!existing.length) {
      await db.insert(wishlistItemsTable).values({ userId: session.id, productId });
    }

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/wishlist/:productId", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    await db
      .delete(wishlistItemsTable)
      .where(and(eq(wishlistItemsTable.userId, session.id), eq(wishlistItemsTable.productId, req.params.productId)));

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
