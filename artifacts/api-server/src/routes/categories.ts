import { Router } from "express";
import { db } from "@workspace/db";
import { eventCategoriesTable, productsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db
      .select()
      .from(eventCategoriesTable)
      .where(eq(eventCategoriesTable.isActive, true))
      .orderBy(eventCategoriesTable.displayOrder);

    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const [{ value: productCount }] = await db
          .select({ value: count() })
          .from(productsTable)
          .where(eq(productsTable.categoryId, cat.id));
        return {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          coverImageUrl: cat.coverImageUrl,
          displayOrder: cat.displayOrder,
          isActive: cat.isActive,
          productCount: Number(productCount),
        };
      })
    );

    res.json(categoriesWithCount);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/categories/:slug", async (req, res) => {
  try {
    const category = await db
      .select()
      .from(eventCategoriesTable)
      .where(eq(eventCategoriesTable.slug, req.params.slug))
      .limit(1);

    if (!category.length) {
      return res.status(404).json({ error: "Category not found" });
    }

    const [{ value: productCount }] = await db
      .select({ value: count() })
      .from(productsTable)
      .where(eq(productsTable.categoryId, category[0].id));

    res.json({ ...category[0], productCount: Number(productCount) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
