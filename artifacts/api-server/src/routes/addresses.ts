import { Router } from "express";
import { db } from "@workspace/db";
import { addressesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

router.get("/addresses", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const addresses = await db
      .select()
      .from(addressesTable)
      .where(eq(addressesTable.userId, session.id))
      .orderBy(addressesTable.isDefault);

    res.json(addresses);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/addresses", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { label, fullAddress, city, state, pincode, isDefault } = req.body;

    if (isDefault) {
      await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, session.id));
    }

    const [newAddress] = await db
      .insert(addressesTable)
      .values({ userId: session.id, label, fullAddress, city, state, pincode, isDefault: isDefault || false })
      .returning();

    res.status(201).json(newAddress);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/addresses/:id", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { label, fullAddress, city, state, pincode, isDefault } = req.body;

    if (isDefault) {
      await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, session.id));
    }

    await db
      .update(addressesTable)
      .set({ label, fullAddress, city, state, pincode, isDefault: isDefault || false })
      .where(and(eq(addressesTable.id, req.params.id), eq(addressesTable.userId, session.id)));

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/addresses/:id", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    await db
      .delete(addressesTable)
      .where(and(eq(addressesTable.id, req.params.id), eq(addressesTable.userId, session.id)));

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/addresses/:id/default", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, session.id));
    await db
      .update(addressesTable)
      .set({ isDefault: true })
      .where(and(eq(addressesTable.id, req.params.id), eq(addressesTable.userId, session.id)));

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
