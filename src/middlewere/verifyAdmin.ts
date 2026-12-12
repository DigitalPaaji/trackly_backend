
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import SuperAdmin from "../modulesold/SuperAdmin/superAdmin.Model";
import Admin from "../modulesold/Admin/admin.model";


interface AdminTokenPayload extends JwtPayload {
  id: string;
  email: string;
}

export const verifyAdminMid = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Get token from cookie
    const token = req.cookies?.admin_token;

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

   
    const decoded = jwt.verify(
      token,
      secret,
      { algorithms: ["HS256"] }
    ) as AdminTokenPayload;


    if (!decoded.id || !decoded.email) {
      res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
      return;
    }

    // 5. Find Super Admin
    const admin = await Admin.findById(decoded.id).populate("subuser","name email");

    if (!admin) {
      res.status(401).json({
        success: false,
        message: " Admin account not found.",
      });
      return;
    }

    // 6. Check account status
    if (!admin.active) {
      res.clearCookie("admin_token", {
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

   
    res.locals.admin = admin;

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
