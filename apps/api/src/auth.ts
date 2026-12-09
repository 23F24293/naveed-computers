import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "@naveed/shared";

const JWT_SECRET = process.env.JWT_SECRET || "naveed-computers-dev-secret-2026";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });
}

export function requireAdmin(roles?: Role[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
      if (roles && !roles.includes(decoded.role)) {
        res.status(403).json({ error: "Insufficient permissions for this action" });
        return;
      }
      req.user = decoded;
      next();
    } catch {
      res.status(401).json({ error: "Invalid or expired session" });
    }
  };
}
