import { Router } from "express";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db";
import { eq, and, desc, count } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

router.get("/notifications", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const notifications = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, session.id))
      .orderBy(desc(notificationsTable.createdAt))
      .limit(50);

    res.json(notifications);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/notifications/unread-count", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.json({ count: 0 });

  try {
    const [{ total }] = await db
      .select({ total: count() })
      .from(notificationsTable)
      .where(and(eq(notificationsTable.userId, session.id), eq(notificationsTable.isRead, false)));

    res.json({ count: Number(total) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/notifications/read-all", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    await db
      .update(notificationsTable)
      .set({ isRead: true })
      .where(eq(notificationsTable.userId, session.id));

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
