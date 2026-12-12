
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import Admin from "../modulesold/Admin/admin.model";
import { SubUser } from "../modulesold/Subuser/Subuser.model";

interface AdminTokenPayload extends JwtPayload {
  id: string;
  email: string;
  role: "admin" | "subuser";
}

export const verifyAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {

    // 1. Get token
    const adminToken = req.cookies?.admin_token;
    const subuserToken = req.cookies?.subuser_token;

    const token = adminToken || subuserToken;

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
      res.status(500).json({
        success: false,
        message: "Server authentication configuration error.",
      });
      return;
    }

    // 3. Verify JWT
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    }) as AdminTokenPayload;

    if (!decoded.id || !decoded.email || !decoded.role) {
      res.status(403).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    // 4. Admin authentication
    if (decoded.role === "admin") {

      // Ensure admin token was used
      if (!adminToken) {
        res.status(403).json({
          success: false,
          message: "Invalid admin authentication.",
        });
        return;
      }

      const admin = await Admin.findById(decoded.id);

      if (!admin) {
        res.clearCookie("admin_token", { path: "/" });

        res.status(401).json({
          success: false,
          message: "Admin account not found.",
        });
        return;
      }

      // Check admin status
      if (!admin.active) {
        res.clearCookie("admin_token", { path: "/" });

        res.status(403).json({
          success: false,
          message: "Your account has been deactivated.",
        });
        return;
      }

      res.locals.auth = {
        role: "admin",
        data: admin,
      };
    }

    // 5. SubUser authentication
    else if (decoded.role === "subuser") {

      // Ensure subuser token was used
      if (!subuserToken) {
        res.status(403).json({
          success: false,
          message: "Invalid subuser authentication.",
        });
        return;
      }

      const subuser = await SubUser.findById(decoded.id);

      if (!subuser) {
        res.clearCookie("subuser_token", { path: "/" });

        res.status(401).json({
          success: false,
          message: "User account not found.",
        });
        return;
      }

      res.locals.auth = {
        role: "subuser",
        data: subuser,
      };
    }

    else {
      res.status(403).json({
        success: false,
        message: "Access denied. Invalid role.",
      });
      return;
    }
  
    next();


  } catch (error) {

    if (error instanceof jwt.TokenExpiredError) {
      res.clearCookie("admin_token", { path: "/" });
      res.clearCookie("subuser_token", { path: "/" });

      res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.clearCookie("admin_token", { path: "/" });
      res.clearCookie("subuser_token", { path: "/" });

      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    console.error("Auth Middleware Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error during authentication.",
    });
  }
};
