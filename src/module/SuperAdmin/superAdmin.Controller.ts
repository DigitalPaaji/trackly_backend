import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "./superAdmin.Model";
import ExixtUser from "../ExixtUserModel/Exixtusermodel";
import { tryCatch } from "bullmq";



const generateToken = (adminId: string) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: adminId,
      role: "SUPER_ADMIN",
    },
    secret,
    { expiresIn: "7d" }
  );
};


const setAuthCookie = (res: Response, token: string,tokenName:string) => {
  res.cookie(tokenName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
};




export const createSuperAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  let createdSuperAdminId: any = null;
  let createdUserId: any = null;

  try {
    const {
      name,
      email,
      phone,
      password,
      defaultadmin = false,
    } = req.body;

    if (!name || !email || !phone || !password) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
      return;
    }

    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
      return;
    }

    if (typeof defaultadmin !== "boolean") {
      res.status(400).json({
        success: false,
        message: "Invalid default admin value",
      });
      return;
    }

    const normalizedName = String(name).trim();
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedPhone = String(phone).trim();

    if (!normalizedName || !normalizedEmail || !normalizedPhone) {
      res.status(400).json({
        success: false,
        message: "Invalid input fields",
      });
      return;
    }

    // Check existing user
    const existingAdmin = await ExixtUser.findOne({
      $or: [
        { email: normalizedEmail },
        { phone: normalizedPhone },
      ],
    });

    if (existingAdmin) {
      res.status(409).json({
        success: false,
        message: "Email or phone already registered",
      });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Validity: 2 months
    const validDate = new Date();
    validDate.setMonth(validDate.getMonth() + 2);

    // Create login identity first
    const user = await ExixtUser.create({
      email: normalizedEmail,
      phone: normalizedPhone,
      role: "super_admin",
    });

    createdUserId = user._id;

    // Create Super Admin
    const admin = await SuperAdmin.create({
      name: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      defaule: defaultadmin,
      validity: validDate,
    });

    createdSuperAdminId = admin._id;

    // Set default only after successful creation
    if (defaultadmin) {
      await SuperAdmin.updateMany(
        { _id: { $ne: admin._id }, defaule: true },
        { $set: { defaule: false } }
      );
    }

    res.status(201).json({
      success: true,
      message: "Super Admin created successfully",
      super_admin: admin,
    });

  } catch (error: any) {
    console.error("Create Super Admin Error:", error);

    // Rollback partially created records
    try {
      if (createdSuperAdminId) {
        await SuperAdmin.deleteOne({
          _id: createdSuperAdminId,
        });
      }

      if (createdUserId) {
        await ExixtUser.deleteOne({
          _id: createdUserId,
        });
      }
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }

    if (error.code === 11000) {
      res.status(409).json({
        success: false,
        message: "Email or phone already registered",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getAllSuperAdmin = async(req: Request,res: Response)=>{
try {
  const allAdmins = await SuperAdmin.find().sort({defaule:-1}).select("createAdmins createUser defaule email name phone validity")

return res.status(200).json({success:true,super_admin:allAdmins})
} catch (error) {
  return res.status(500).json({success:false,message:error})
}
}





export const loginSuperAdmin = async (req: Request,res: Response)=> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

  
    const admin = await SuperAdmin.findOne({
      email: String(email).trim().toLowerCase(),
    }).select("+password");




    if (!admin) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

   
    if (!admin.active) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated",
      });
      return;
    }


    const isPasswordValid = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    


    // Update last login
    admin.lastLogin = new Date();
    await admin.save();
    const token = generateToken(admin._id.toString());

    // Set cookie
    res.cookie("crm_user", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        active: admin.active,
        lastLogin: admin.lastLogin,
      },
    });
  } catch (error: any) {
    console.error("Super Admin Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const logoutSuperAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {

  
  res.clearCookie("super_admin_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const verifyAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {

try {
   const admin = res.locals.superAdmin;

   res.status(200).json({
      success: true,
      message: "Super Admin dashboard",
      data: admin,
    });

} catch (error) {
    res.status(200).json({
    success: true,
    message: "Logout successful",
  }); 
}

}





