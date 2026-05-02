import { pgTable, text, integer, boolean, uuid, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const eventCategoriesTable = pgTable("event_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").unique().notNull(),
  name: text("name").notNull(),
  description: text("description"),
  coverImageUrl: text("cover_image_url"),
  displayOrder: integer("display_order"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEventCategorySchema = createInsertSchema(eventCategoriesTable).omit({ id: true, createdAt: true });
export type InsertEventCategory = z.infer<typeof insertEventCategorySchema>;
export type EventCategoryRow = typeof eventCategoriesTable.$inferSelect;
