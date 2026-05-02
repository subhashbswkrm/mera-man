import type { Request, Response } from "express";

interface SessionData {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
}

export function getSession(req: Request): SessionData | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const payload = Buffer.from(authHeader.split(" ")[1], "base64").toString("utf-8");
      return JSON.parse(payload) as SessionData;
    } catch {
      return null;
    }
  }
  return null;
}

export function setSession(res: Response, data: SessionData): void {
  const token = Buffer.from(JSON.stringify(data)).toString("base64");
  res.setHeader("X-Session-Token", token);
}

export function clearSession(res: Response): void {
  res.setHeader("X-Session-Token", "");
}
