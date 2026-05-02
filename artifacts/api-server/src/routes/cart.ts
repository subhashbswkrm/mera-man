import { Router } from "express";
import { db } from "@workspace/db";
import { cartItemsTable, productsTable, eventCategoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

async function getCartData(userId: string) {
  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.userId, userId));

  const enrichedItems = await Promise.all(
    items.map(async (item) => {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId!)).limit(1);
      const [category] = product
        ? await db.select({ name: eventCategoriesTable.name, slug: eventCategoriesTable.slug })
            .from(eventCategoriesTable)
            .where(eq(eventCategoriesTable.id, product.categoryId!))
            .limit(1)
        : [null];
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        eventDate: item.eventDate,
        eventAddressId: item.eventAddressId,
        customNotes: item.customNotes,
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

  const subtotal = enrichedItems.reduce((sum, item) => {
    const price = item.product?.discountedPrice ?? item.product?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const discount = enrichedItems.reduce((sum, item) => {
    if (item.product?.discountedPrice) {
      return sum + (item.product.price - item.product.discountedPrice) * item.quantity;
    }
    return sum;
  }, 0);

  return {
    items: enrichedItems,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    total: Math.round(subtotal * 100) / 100,
    itemCount: enrichedItems.reduce((sum, i) => sum + i.quantity, 0),
  };
}

router.get("/cart", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.json({ items: [], subtotal: 0, discount: 0, total: 0, itemCount: 0 });

  try {
    res.json(await getCartData(session.id));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cart", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { productId, quantity = 1, eventDate, eventAddressId, customNotes } = req.body;

    const existing = await db
      .select()
      .from(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, session.id), eq(cartItemsTable.productId, productId)))
      .limit(1);

    if (existing.length) {
      await db
        .update(cartItemsTable)
        .set({ quantity: existing[0].quantity + quantity })
        .where(eq(cartItemsTable.id, existing[0].id));
    } else {
      await db.insert(cartItemsTable).values({
        userId: session.id,
        productId,
        quantity,
        eventDate: eventDate || null,
        eventAddressId: eventAddressId || null,
        customNotes: customNotes || null,
      });
    }

    res.json(await getCartData(session.id));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/cart/:productId", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { quantity, eventDate, eventAddressId, customNotes } = req.body;
    const update: Record<string, unknown> = {};
    if (quantity !== undefined) update.quantity = quantity;
    if (eventDate !== undefined) update.eventDate = eventDate;
    if (eventAddressId !== undefined) update.eventAddressId = eventAddressId;
    if (customNotes !== undefined) update.customNotes = customNotes;

    await db
      .update(cartItemsTable)
      .set(update)
      .where(and(eq(cartItemsTable.userId, session.id), eq(cartItemsTable.productId, req.params.productId)));

    res.json(await getCartData(session.id));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cart/clear", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, session.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cart/:productId", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    await db
      .delete(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, session.id), eq(cartItemsTable.productId, req.params.productId)));

    res.json(await getCartData(session.id));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
