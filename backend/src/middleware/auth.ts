import type { NextFunction, Request, Response } from "express";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminToken,
  type AdminSessionPayload,
} from "../services/jwt.js";

export interface AuthenticatedRequest extends Request {
  admin?: AdminSessionPayload;
}

export async function getAdminFromRequest(
  req: Request
): Promise<AdminSessionPayload | null> {
  const token = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.admin = admin;
  next();
}
