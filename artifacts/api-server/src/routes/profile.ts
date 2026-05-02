import { Router } from "express";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getSession } from "../lib/session";

const router = Router();

router.get("/profile", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [profile] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.id, session.id))
      .limit(1);

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json({
      id: profile.id,
      fullName: profile.fullName,
      phone: profile.phone,
      avatarUrl: profile.avatarUrl,
      email: profile.email,
      role: profile.role,
      createdAt: profile.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/profile", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { fullName, phone, avatarUrl } = req.body;
    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (fullName !== undefined) update.fullName = fullName;
    if (phone !== undefined) update.phone = phone;
    if (avatarUrl !== undefined) update.avatarUrl = avatarUrl;

    await db.update(profilesTable).set(update).where(eq(profilesTable.id, session.id));

    const [updated] = await db.select().from(profilesTable).where(eq(profilesTable.id, session.id)).limit(1);
    res.json({ id: updated.id, fullName: updated.fullName, phone: updated.phone, avatarUrl: updated.avatarUrl, email: updated.email, role: updated.role, createdAt: updated.createdAt });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
