
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import { SubUser } from "../modulesold/Subuser/Subuser.model";
import Sub_user from "../module/subUser/subuser.model";


interface AdminTokenPayload extends JwtPayload {
  id: string;
  email: string;
}

export const verifySubUserMid = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Get token from cookie
    const token = req.cookies?.user_auth;
       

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
    ) as AdminTokenPayload;

    // 4. Verify role
    if (!decoded.id || !decoded.email) {
      res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
      return;
    }

    // 5. Find Super Admin
    const admin = await Sub_user.findById(decoded.id).populate("leadSetUpId","title");

    if (!admin) {
      res.status(401).json({
        success: false,
        message: " User account not found.",
      });
      return;
    }



   
    res.locals.subuser = admin;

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

  

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



