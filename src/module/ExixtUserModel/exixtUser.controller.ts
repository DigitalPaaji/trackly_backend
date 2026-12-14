import type { Request, Response } from "express";
import ExixtUser from "./Exixtusermodel";
import SuperAdmin from "../SuperAdmin/superAdmin.Model";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../user/user.model";
import Sub_user from "../subUser/subuser.model";


const generateToken = (adminId: string,role:string,email:string) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: adminId,
      email,
      role
    },
    secret,
    { expiresIn: "7d" }
  );
};



export const LoginAll = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await ExixtUser.findOne({
      email: normalizedEmail,
    });

    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    let account: any = null;
    let loginPath = "";

    switch (existingUser.role) {
      case "super_admin":
        account = await SuperAdmin.findOne({
          email: normalizedEmail,
        }).select("+password");

        loginPath = "super-admin";
        break;

      case "user":
        account = await User.findOne({
          email: normalizedEmail,
          role: "user",
        }).select("+password");

        loginPath = "user";
        break;

        case "admin":
        account = await User.findOne({
          email: normalizedEmail,
          role: "admin",
        }).select("+password");

        loginPath = "admin";
        break;

       case "sub_user":
        account = await Sub_user.findOne({
          email: normalizedEmail,
        }).select("+password");

        loginPath = "sub_user";
        break;


      default:
        return res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
    }

    if (!account) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      account.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(
      account._id,
      existingUser.role,
      normalizedEmail
    );

    res.cookie("user_auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      path: loginPath,
      role: existingUser.role,
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};



