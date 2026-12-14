import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "./superAdmin.Model";
import ExixtUser from "../ExixtUserModel/Exixtusermodel";
import { tryCatch } from "bullmq";
import User from "../user/user.model";
import Lead from "../Leads/Leads.model";
import FollowUp from "../followups/followups.model";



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


export const getSuperAdminDash = async (
  req: Request,
  res: Response
) => {
  try {
    const superAdmin = res.locals.superAdmin;

    if (!superAdmin?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized Super Admin",
      });
    }

    const superAdminId = superAdmin._id;

  


    const users = await User.find({
      sup_admin: superAdminId,
    })
      .select(
        "_id name email phone role status wallet validity bizcategory fieldscount formCount createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    // Separate users according to role
    const admins = users.filter(
      (user: any) => user.role === "admin"
    );

    const subusers = users.filter(
      (user: any) => user.role === "subuser"
    );

    const normalUsers = users.filter(
      (user: any) => user.role === "user"
    );

    const userIds = users.map((user: any) => user._id);

    // 2. Lead and Follow-up filters
    // Includes leads created by connected users and leads
    // linked to their admin/user accounts.
    const leadFilter = {
      $or: [
        { createby: { $in: userIds } },
        { User_Id: { $in: userIds } },
      ],
    };

    const followupFilter : any = {
      $or: [
        { createby: { $in: userIds } },
        { User_Id: { $in: userIds } },
      ],
    };

    // 3. Date range: last 12 months
    const now = new Date();

    const twelveMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    // 4. Dashboard counts
    const [
      totalLeads,
      totalFollowups,
      leadsByStatus,
      acceptedUsers,
      rejectedUsers,
      totalWallet,
    ] = await Promise.all([
      Lead.countDocuments(leadFilter),

      FollowUp.countDocuments(followupFilter),

      Lead.aggregate([
        { $match: leadFilter },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      User.countDocuments({
        sup_admin: superAdminId,
        status: "accept",
      }),

      User.countDocuments({
        sup_admin: superAdminId,
        status: "rejected",
      }),

      User.aggregate([
        { $match: { sup_admin: superAdminId } },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$wallet", 0] } },
          },
        },
      ]),
    ]);

    // 5. Status chart
    const statuses = [
      "new",
      "contacted",
      "interested",
      "converted",
      "lost",
    ];

    const statusCounts = statuses.map((status) => {
      const found = leadsByStatus.find(
        (item: any) => item._id === status
      );

      return found?.count || 0;
    });

    // 6. Monthly leads
    const monthlyLeadsData = await Lead.aggregate([
      {
        $match: {
          ...leadFilter,
          createdAt: {
            $gte: twelveMonthsAgo,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    // 7. Monthly followups
    const monthlyFollowupsData = await FollowUp.aggregate([
      {
        $match: {
          ...followupFilter,
          createdAt: {
            $gte: twelveMonthsAgo,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    // 8. Prepare 12-month chart data
    const monthlyLabels: string[] = [];
    const monthlyLeads: number[] = [];
    const monthlyFollowups: number[] = [];

    for (let i = 0; i < 12; i++) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 11 + i,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      monthlyLabels.push(
        date.toLocaleString("en-US", {
          month: "short",
          year: "numeric",
        })
      );

      const leadFound = monthlyLeadsData.find(
        (item: any) =>
          item._id.year === year &&
          item._id.month === month
      );

      const followupFound = monthlyFollowupsData.find(
        (item: any) =>
          item._id.year === year &&
          item._id.month === month
      );

      monthlyLeads.push(leadFound?.total || 0);
      monthlyFollowups.push(followupFound?.total || 0);
    }

    // 9. Recent leads
    const recentLeads = await Lead.find(leadFilter)
      .select(
        "_id fields status createby createbyModel User_Id createdAt nextFollowup"
      )
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // 10. Recent followups
    const recentFollowups = await FollowUp.find(
      followupFilter
    )
      .select(
        "_id note lead_id createby createbyModel User_Id createdAt"
      )
      .populate("lead_id", "fields status")
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // 11. Account statistics
    const totalUsers = users.length;

    const totalForms = users.reduce(
      (sum: number, user: any) =>
        sum + (user.formCount || 0),
      0
    );

    const totalFieldLimits = users.reduce(
      (sum: number, user: any) =>
        sum + (user.fieldscount || 0),
      0
    );

    const activeUsers = users.filter(
      (user: any) =>
        user.status === "accept" &&
        (!user.validity || new Date(user.validity) >= now)
    ).length;

    return res.status(200).json({
      success: true,
      message: "Super Admin dashboard data fetched successfully",

      superAdmin: {
        _id: superAdmin._id,
        name: superAdmin.name,
        email: superAdmin.email,
        phone: superAdmin.phone,
      },

      stats: {
        totalUsers,
        totalAdmins: admins.length,
        totalSubusers: subusers.length,
        totalNormalUsers: normalUsers.length,

        acceptedUsers,
        rejectedUsers,
        activeUsers,

        totalLeads,
        totalFollowups,

        totalWallet: totalWallet[0]?.total || 0,

        totalForms,
        totalFieldLimits,
      },

      charts: {
        monthlyLeads: {
          labels: monthlyLabels,
          data: monthlyLeads,
        },

        monthlyFollowups: {
          labels: monthlyLabels,
          data: monthlyFollowups,
        },

        leadsByStatus: {
          labels: statuses,
          data: statusCounts,
        },

        usersByRole: {
          labels: ["Admin", "SubUser", "User"],
          data: [
            admins.length,
            subusers.length,
            normalUsers.length,
          ],
        },
      },

      recentUsers: users.slice(0, 10),

      recentLeads,
      recentFollowups,
    });

  } catch (error: any) {
    console.error("Super Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};



