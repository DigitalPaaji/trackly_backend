
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import SuperAdmin from "../modules/SuperAdmin/superAdmin.Model";


interface SuperAdminTokenPayload extends JwtPayload {
  sub: string;
  role: "SUPER_ADMIN";
}

export const verifySuperAdminMid = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Get token from cookie
    const token = req.cookies?.super_admin_token;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
      return;
    }

    // 2. Check JWT secret
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    // 3. Verify token
    const decoded = jwt.verify(
      token,
      secret,
      { algorithms: ["HS256"] }
    ) as SuperAdminTokenPayload;

    // 4. Verify role
    if (decoded.role !== "SUPER_ADMIN" || !decoded.sub) {
      res.status(403).json({
        success: false,
        message: "Access denied. Super Admin only.",
      });
      return;
    }

    // 5. Find Super Admin
    const admin = await SuperAdmin.findById(decoded.sub);

    if (!admin) {
      res.status(401).json({
        success: false,
        message: "Super Admin account not found.",
      });
      return;
    }

    // 6. Check account status
    if (!admin.active) {
      res.clearCookie("super_admin_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
      return;
    }

   
    res.locals.superAdmin = admin;

    next();

  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.JsonWebTokenError
    ) {
      res.clearCookie("super_admin_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again.",
      });
      return;
    }

    console.error("Super Admin Middleware Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
