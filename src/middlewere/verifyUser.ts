
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import SuperAdmin from "../module/SuperAdmin/superAdmin.Model";
import User from "../module/user/user.model";


interface UserTokenPayload extends JwtPayload {
  id: string;
  role: "user";
}

export const verifyUserMid = async (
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
    ) as UserTokenPayload;


    
    // 4. Verify role
    if (decoded.role !== "user" || !decoded.id) {
      res.status(403).json({
        success: false,
        message: "Access denied. User only.",
      });
      return;
    }

    // 5. Find Super Admin
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "user account not found.",
      });
      return;
    }

   
    if (user.status !== "accept" || user.role !== "user" ) {
      res.clearCookie("user_auth", {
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

   
    res.locals.user = user;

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
