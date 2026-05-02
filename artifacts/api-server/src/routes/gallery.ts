import { Router } from "express";
import { db } from "@workspace/db";
import { galleryItemsTable, eventCategoriesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router = Router();

router.get("/gallery", async (req, res) => {
  try {
    const { categoryId, featured, limit } = req.query as Record<string, string>;

    let query = db
      .select()
      .from(galleryItemsTable)
      .leftJoin(eventCategoriesTable, eq(galleryItemsTable.categoryId, eventCategoriesTable.id))
      .orderBy(asc(galleryItemsTable.displayOrder));

    const items = await query;

    let filtered = items;
    if (categoryId) filtered = filtered.filter((i) => i.gallery_items.categoryId === categoryId);
    if (featured === "true") filtered = filtered.filter((i) => i.gallery_items.isFeatured);
    if (limit) filtered = filtered.slice(0, parseInt(limit));

    res.json(
      filtered.map((i) => ({
        id: i.gallery_items.id,
        categoryId: i.gallery_items.categoryId,
        categoryName: i.event_categories?.name,
        imageUrl: i.gallery_items.imageUrl,
        caption: i.gallery_items.caption,
        isFeatured: i.gallery_items.isFeatured,
        displayOrder: i.gallery_items.displayOrder,
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
