import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, eventCategoriesTable } from "@workspace/db";
import { eq, and, ilike, or } from "drizzle-orm";

const router = Router();

function sanitize(q: string) {
  return q.trim().slice(0, 100).replace(/[%_\\]/g, (c) => `\\${c}`);
}

router.get("/search", async (req, res) => {
  try {
    const { q, type = "all", page = "1" } = req.query as Record<string, string>;
    if (!q || q.trim().length < 2) {
      return res.json({ products: [], categories: [], productCount: 0, categoryCount: 0, query: q || "" });
    }

    const query = sanitize(q);
    const pageNum = Math.max(1, parseInt(page));
    const limit = 12;
    const offset = (pageNum - 1) * limit;
    const like = `%${query}%`;

    let products: typeof productsTable.$inferSelect[] = [];
    let categories: typeof eventCategoriesTable.$inferSelect[] = [];

    if (type === "all" || type === "products") {
      products = await db
        .select()
        .from(productsTable)
        .where(and(eq(productsTable.isAvailable, true), or(ilike(productsTable.name, like), ilike(productsTable.shortDescription, like))))
        .limit(limit)
        .offset(offset);
    }

    if (type === "all" || type === "categories") {
      categories = await db
        .select()
        .from(eventCategoriesTable)
        .where(and(eq(eventCategoriesTable.isActive, true), or(ilike(eventCategoriesTable.name, like), ilike(eventCategoriesTable.description, like))))
        .limit(5);
    }

    const enrichedProducts = await Promise.all(
      products.map(async (p) => {
        const [cat] = await db
          .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
          .from(eventCategoriesTable)
          .where(eq(eventCategoriesTable.id, p.categoryId!))
          .limit(1);
        return {
          id: p.id,
          categoryId: p.categoryId,
          name: p.name,
          shortDescription: p.shortDescription,
          price: Number(p.price),
          discountedPrice: p.discountedPrice ? Number(p.discountedPrice) : null,
          images: (p.images as string[]) || [],
          tags: (p.tags as string[]) || [],
          includes: (p.includes as string[]) || [],
          isAvailable: p.isAvailable,
          categoryName: cat?.name,
          categorySlug: cat?.slug,
        };
      })
    );

    res.json({ products: enrichedProducts, categories, productCount: enrichedProducts.length, categoryCount: categories.length, query });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/search/quick", async (req, res) => {
  try {
    const { q } = req.query as { q: string };
    if (!q || q.trim().length < 2) {
      return res.json({ products: [], categories: [], query: q || "" });
    }

    const query = sanitize(q);
    const like = `%${query}%`;

    const [products, categories] = await Promise.all([
      db.select().from(productsTable)
        .where(and(eq(productsTable.isAvailable, true), ilike(productsTable.name, like)))
        .limit(5),
      db.select().from(eventCategoriesTable)
        .where(and(eq(eventCategoriesTable.isActive, true), ilike(eventCategoriesTable.name, like)))
        .limit(3),
    ]);

    const enrichedProducts = await Promise.all(
      products.map(async (p) => {
        const [cat] = await db
          .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
          .from(eventCategoriesTable)
          .where(eq(eventCategoriesTable.id, p.categoryId!))
          .limit(1);
        return {
          id: p.id, categoryId: p.categoryId, name: p.name, shortDescription: p.shortDescription,
          price: Number(p.price),
          discountedPrice: p.discountedPrice ? Number(p.discountedPrice) : null,
          images: (p.images as string[]) || [], tags: (p.tags as string[]) || [], includes: (p.includes as string[]) || [],
          isAvailable: p.isAvailable, categoryName: cat?.name, categorySlug: cat?.slug,
        };
      })
    );

    res.json({ products: enrichedProducts, categories, query });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
