import { Router } from "express";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { setSession, clearSession } from "../lib/session";

const router = Router();

router.post("/auth/login", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    let [profile] = await db.select().from(profilesTable).where(eq(profilesTable.email, email)).limit(1);

    if (!profile) {
      const [newProfile] = await db
        .insert(profilesTable)
        .values({ email, fullName: name || email.split("@")[0], role: "user" })
        .returning();
      profile = newProfile;
    }

    const sessionData = {
      id: profile.id,
      email: profile.email,
      name: profile.fullName || profile.email,
      avatarUrl: profile.avatarUrl,
      role: profile.role,
    };

    setSession(res, sessionData);
    res.json({ user: sessionData });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/logout", (req, res) => {
  clearSession(res);
  res.json({ success: true });
});

router.get("/auth/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });

    const userId = authHeader.split(" ")[1];
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, userId)).limit(1);

    if (!profile) return res.status(404).json({ error: "Profile not found" });

    res.json({
      id: profile.id,
      email: profile.email,
      name: profile.fullName,
      avatarUrl: profile.avatarUrl,
      role: profile.role,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
