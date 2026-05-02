import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, eventCategoriesTable, reviewsTable } from "@workspace/db";
import { eq, and, gte, lte, desc, asc, ne, sql, avg, count } from "drizzle-orm";

const router = Router();

async function getProductWithRating(product: typeof productsTable.$inferSelect) {
  const [ratingResult] = await db
    .select({ avgRating: avg(reviewsTable.rating), reviewCount: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, product.id));

  const avgRating = ratingResult.avgRating ? Number(Number(ratingResult.avgRating).toFixed(1)) : null;
  const reviewCount = Number(ratingResult.reviewCount);

  return {
    id: product.id,
    categoryId: product.categoryId,
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    price: Number(product.price),
    discountedPrice: product.discountedPrice ? Number(product.discountedPrice) : null,
    images: (product.images as string[]) || [],
    tags: (product.tags as string[]) || [],
    includes: (product.includes as string[]) || [],
    durationHours: product.durationHours,
    isAvailable: product.isAvailable,
    stockCount: product.stockCount,
    avgRating: reviewCount > 0 ? avgRating : null,
    reviewCount: reviewCount > 0 ? reviewCount : null,
    createdAt: product.createdAt,
  };
}

router.get("/products", async (req, res) => {
  try {
    const { categoryId, minPrice, maxPrice, sort, page = "1", limit = "12" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [eq(productsTable.isAvailable, true)];
    if (categoryId) conditions.push(eq(productsTable.categoryId, categoryId));
    if (minPrice) conditions.push(gte(sql`CAST(${productsTable.price} AS numeric)`, parseFloat(minPrice)));
    if (maxPrice) conditions.push(lte(sql`CAST(${productsTable.price} AS numeric)`, parseFloat(maxPrice)));

    let orderBy;
    switch (sort) {
      case "price_asc": orderBy = asc(sql`CAST(${productsTable.price} AS numeric)`); break;
      case "price_desc": orderBy = desc(sql`CAST(${productsTable.price} AS numeric)`); break;
      default: orderBy = desc(productsTable.createdAt);
    }

    const products = await db
      .select()
      .from(productsTable)
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(productsTable)
      .where(and(...conditions));

    const productsWithRatings = await Promise.all(
      products.map(async (p) => {
        const enriched = await getProductWithRating(p);
        const category = await db
          .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
          .from(eventCategoriesTable)
          .where(eq(eventCategoriesTable.id, p.categoryId!))
          .limit(1);
        return { ...enriched, categoryName: category[0]?.name, categorySlug: category[0]?.slug };
      })
    );

    res.json({
      products: productsWithRatings,
      total: Number(total),
      page: pageNum,
      totalPages: Math.ceil(Number(total) / limitNum),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/featured", async (req, res) => {
  try {
    const limit = Math.min(20, parseInt((req.query.limit as string) || "8"));

    const products = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.isAvailable, true))
      .orderBy(sql`RANDOM()`)
      .limit(limit);

    const enriched = await Promise.all(
      products.map(async (p) => {
        const enrichedProduct = await getProductWithRating(p);
        const category = await db
          .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
          .from(eventCategoriesTable)
          .where(eq(eventCategoriesTable.id, p.categoryId!))
          .limit(1);
        return { ...enrichedProduct, categoryName: category[0]?.name, categorySlug: category[0]?.slug };
      })
    );

    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const [product] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, req.params.id))
      .limit(1);

    if (!product) return res.status(404).json({ error: "Product not found" });

    const enriched = await getProductWithRating(product);
    const [category] = await db
      .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
      .from(eventCategoriesTable)
      .where(eq(eventCategoriesTable.id, product.categoryId!))
      .limit(1);

    res.json({ ...enriched, categoryName: category?.name, categorySlug: category?.slug });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id/related", async (req, res) => {
  try {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, req.params.id)).limit(1);
    if (!product) return res.status(404).json({ error: "Not found" });

    const related = await db
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.categoryId, product.categoryId!), eq(productsTable.isAvailable, true), ne(productsTable.id, req.params.id)))
      .orderBy(sql`RANDOM()`)
      .limit(6);

    const enriched = await Promise.all(
      related.map(async (p) => {
        const enrichedProduct = await getProductWithRating(p);
        const [cat] = await db
          .select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
          .from(eventCategoriesTable)
          .where(eq(eventCategoriesTable.id, p.categoryId!))
          .limit(1);
        return { ...enrichedProduct, categoryName: cat?.name, categorySlug: cat?.slug };
      })
    );

    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
