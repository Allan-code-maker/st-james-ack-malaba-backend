import { Request, Response, NextFunction } from "express";
import { auth, db } from "../firebase";

export interface AuthRequest extends Request {
  uid?: string;
  isAdmin?: boolean;
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split("Bearer ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  try {
    const decoded = await auth.verifyIdToken(token);
    req.uid = decoded.uid;
    const adminDoc = await db.collection("admins").doc(decoded.uid).get();
    req.isAdmin = adminDoc.exists;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.isAdmin) return res.status(403).json({ error: "Admin access required" });
  next();
}
