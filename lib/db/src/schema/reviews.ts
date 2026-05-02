import { pgTable, text, integer, boolean, uuid, timestamp, json, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { productsTable } from "./products";
import { profilesTable } from "./profiles";

export const reviewsTable = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").references(() => productsTable.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => profilesTable.id, { onDelete: "cascade" }),
  orderId: uuid("order_id"),
  rating: integer("rating").notNull(),
  title: text("title"),
  body: text("body"),
  images: json("images").$type<string[]>().default([]),
  isVerifiedPurchase: boolean("is_verified_purchase").default(false).notNull(),
  helpfulCount: integer("helpful_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  check("rating_check", sql`${table.rating} >= 1 AND ${table.rating} <= 5`),
]);

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, createdAt: true, isVerifiedPurchase: true, helpfulCount: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type ReviewRow = typeof reviewsTable.$inferSelect;
