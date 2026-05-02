import { pgTable, text, boolean, uuid, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { eventCategoriesTable } from "./eventCategories";

export const galleryItemsTable = pgTable("gallery_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id").references(() => eventCategoriesTable.id),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  displayOrder: integer("display_order"),
  isFeatured: boolean("is_featured").default(false),
});

export const insertGalleryItemSchema = createInsertSchema(galleryItemsTable).omit({ id: true });
export type InsertGalleryItem = z.infer<typeof insertGalleryItemSchema>;
export type GalleryItemRow = typeof galleryItemsTable.$inferSelect;
