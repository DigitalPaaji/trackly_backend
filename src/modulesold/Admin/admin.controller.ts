import type { Request, Response } from "express";
import Admin from "./admin.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { emailQueue } from "../../queues/email.queue";
import LeadSetup, { ILeadField } from "../LeadSetup/LeadSetup.model";
import LeadPackage from "../leadpackagesForAdmin/leadPackage.model";
import mongoose from "mongoose";
import Lead from "../Leads/Leads.model";
import { SubUser } from "../Subuser/Subuser.model";
import FollowUp from "../followups/followups.model";
import BuyPack from "../buysub/buyPackage.model";



export const createAdmin = async (req: Request, res: Response) => {
  try {
    const {
      name,
      email,
      phone,
      password,
    
      
    } = req.body;

    // Validation
    if (!name || !email || !phone || !password ) {
      return res.status(400).json({
        success: false,
        message: "All required fields are mandatory",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const validDate = new Date();
     validDate.setMonth(validDate.getMonth() + 2);

  

    // Check existing admin
    const existingAdmin = await Admin.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { phone: phone.trim() },
      ],
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email or phone already exists",
      });
    }

    
    const hashedPassword = await bcrypt.hash(password, 12);


       const basePackage = await LeadPackage.findOne({bydefault:true})

// const show_in_table=["Full Name","Email","Phone Number"]
   const admin =await Admin.create({
      name,
      email,
      phone,
      password: hashedPassword,
      validity: validDate,
      subusercreate:basePackage?.subusercreate || 3,
      filedsCreates:basePackage?.fields || 4,
      activeplan:basePackage._id ,
    });


    await emailQueue.add(  "admin-created",
  {
    name: admin.name,
    email: admin.email,
    phone: admin.phone,
    password: password,
    validity: admin.validity,
  },
  {
    jobId: `admin-welcome-${admin._id}`,
  })


//  const fields: ILeadField[] = [
//   {
//     label: "Full Name",
  
//     type: "text",
//     required: true,
//     options: [],
//     placeholder: "Enter Full Name",
 
//     disabled: false,
//     unique:false,
//     showInTable: true,
 
//   },
//   {
//     label: "Email",
   
//     type: "email",
//     required: true,
//     options: [],
//     placeholder: "Enter Email",
   
//     disabled: false,
//     unique:true,
//     showInTable: true,
   
//   },
//   {
//     label: "Phone Number",
 
//     type: "phone",
//     required: true,
//     options: [],
//     placeholder: "Enter Phone Number",
  
//    disabled: false,
//     unique:false,
//     showInTable: true,
  
//   },
//   {
//     label: "Message",
   
//     type: "textarea",
//     required: false,
//     options: [],
//     placeholder: "Enter Message",
//     disabled: false,
   
//       unique:false,
//     showInTable: false,
   
//   },
// ];

//   await LeadSetup.create({
//     admin:admin._id,
//     fields
//   })


    return res.status(201).json({
      success: true,
      message: "Admin created successfully",
  
    });

  } catch (error: any) {
    console.error("Create Admin Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllAdmin = async(req:Request,res:Response)=>{
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 25);
    const search = String(req.query.search || "").trim();
    const active = req.query.active;
    const skip = (page - 1) * limit;

    const filter: any = {};

     if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
      }
      if (active === "true") {
      filter.status = true;
    } else if (active === "false") {
      filter.status = false;
    }

    const [admins, total] = await Promise.all([
      Admin.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Admin.countDocuments(filter),
    ]);
  
     return res.status(200).json({
      success: true,
      message: "Admins fetched successfully",
      data: admins,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });

          } catch (error) {
    
     console.error("Get all admins error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export const getSingleAdmin = async(req:Request,res:Response)=>{
try {
  const adminId = req.params.id;
  const adminData = await Admin.findById(adminId);
return res.status(200).json({success:true,adminData})

} catch (error) {
 return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
}
}

export const UpdateAdmin = async(req:Request,res:Response)=>{
  try {
    const adminId = req.params.id;
    const {name,wallet,active} = req.body
   if(!name.trim()){
    return res.status(401).json({success:false,message:"Name is required"})
  }
  
  const admin = await Admin.findById(adminId)
  
  if(!admin){
    return res.status(401).json({success:false,message:"Admin is not Found "})
  }
  
     admin.name= name;
     admin.wallet = wallet;
     admin.active = active;

     await admin.save()
 
    return res.status(200).json({success:true,message:"Admin Updated"})

  } catch (error) {
     return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
  }
}


export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check active
    if (!admin.active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Check validity
    if (admin.validity <= new Date()) {
      return res.status(403).json({
        success: false,
        message: "Your account validity has expired",
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Generate token
    const token = jwt.sign(
      {
        id: admin._id.toString(),
        email: admin.email,
        role:"admin"
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "30d",
      }
    );

    // Set cookie
    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        active: admin.active,
        validity: admin.validity,
        whatsapp: admin.whatsapp,
      
        lastLogin: admin.lastLogin,
      },
    });

  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const adminLogout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("admin_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    console.error("Admin Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};




export const verifyAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {

try {
   const admin = res.locals.admin;
  

   res.status(200).json({
      success: true,
      message: " Admin dashboard",
      data: admin,
    });







} catch (error) {
    res.status(200).json({
    success: true,
    message: "Logout successful",
  }); 
}

}






// Get current and previous 5 months using Indian timezone
const getMonthRange = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);

  const currentMonth = new Date(Date.UTC(year, month - 1, 1));

  const months: { key: string; label: string }[] = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      Date.UTC(currentMonth.getUTCFullYear(), currentMonth.getUTCMonth() - i, 1)
    );

    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1
    ).padStart(2, "0")}`;

    months.push({
      key,
      label: date.toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC",
      }),
    });
  }

  const firstMonth = new Date(
    Date.UTC(year, month - 1 - 5, 1) - 330 * 60 * 1000
  );

  const nextMonth = new Date(
    Date.UTC(year, month, 1) - 330 * 60 * 1000
  );

  return { months, firstMonth, nextMonth };
};








export const getDashboardDataAdmin = async (
  req: Request,
  res: Response
) => {
  try {
    const admin = res.locals.admin;

    if (!admin?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized admin",
      });
    }

    const adminId = new mongoose.Types.ObjectId(
      String(admin._id)
    );

    const now = new Date();

    const { months, firstMonth, nextMonth } = getMonthRange();

    const monthKeys = months.map((m) => m.key);

    const leadMatch = {
      admin_id: adminId,
    };

    const followupMatch = {
      admin_id: adminId,
    };

    const purchaseMatch = {
      admin_id: adminId,
    };

    // Run dashboard queries together
    const [
      totalLeads,
      totalSubUsers,
      totalFollowups,
      upcomingFollowups,
      overdueFollowups,
      leadStatusData,
      monthlyLeadData,
      monthlyFollowupData,
      totalPackagePurchases,
      totalSpentData,
      monthlyPurchaseData,
      recentLeads,
    ] = await Promise.all([

      // Total leads of organization
      Lead.countDocuments(leadMatch),

      // Total subusers
      SubUser.countDocuments({
        adminId,
      }),

      // All followup notes created by admin and subusers
      FollowUp.countDocuments(followupMatch),

      // Upcoming scheduled followups
      Lead.countDocuments({
        ...leadMatch,
        nextFollowup: { $gte: now },
      }),

      // Overdue scheduled followups
      Lead.countDocuments({
        ...leadMatch,
        nextFollowup: {
          $ne: null,
          $lt: now,
        },
      }),

      // Lead status chart
      Lead.aggregate([
        { $match: leadMatch },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // Monthly leads
      Lead.aggregate([
        {
          $match: {
            ...leadMatch,
            createdAt: {
              $gte: firstMonth,
              $lt: nextMonth,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // Monthly followups
      FollowUp.aggregate([
        {
          $match: {
            ...followupMatch,
            createdAt: {
              $gte: firstMonth,
              $lt: nextMonth,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // Total package purchases
      BuyPack.countDocuments(purchaseMatch),

      // Total money spent on packages
      BuyPack.aggregate([
        { $match: purchaseMatch },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

      // Monthly package purchases
      BuyPack.aggregate([
        {
          $match: {
            ...purchaseMatch,
            createdAt: {
              $gte: firstMonth,
              $lt: nextMonth,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            amount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),

      // Recent leads
      Lead.find(leadMatch)
        .sort({ createdAt: -1 })
        .limit(10)
        .select("fields status nextFollowup createdAt createbyModel")
        .lean(),
    ]);

    // Fixed lead status order
    const statuses = [
      "new",
      "contacted",
      "interested",
      "converted",
      "lost",
    ];

    const statusLabels = [
      "New",
      "Contacted",
      "Interested",
      "Converted",
      "Lost",
    ];

    const statusColors = [
      "#3B82F6",
      "#8B5CF6",
      "#F59E0B",
      "#10B981",
      "#EF4444",
    ];

    const leadStatusMap = new Map(
      leadStatusData.map((item) => [
        item._id,
        item.count,
      ])
    );

    const leadStatusChart = {
      labels: statusLabels,
      datasets: [
        {
          label: "Leads",
          data: statuses.map(
            (status) => leadStatusMap.get(status) || 0
          ),
          backgroundColor: statusColors,
          borderWidth: 0,
        },
      ],
    };

    // Convert monthly aggregation into chart data
    const monthlyLeadMap = new Map(
      monthlyLeadData.map((item) => [
        item._id,
        item.count,
      ])
    );

    const monthlyFollowupMap = new Map(
      monthlyFollowupData.map((item) => [
        item._id,
        item.count,
      ])
    );

    const monthlyPurchaseMap = new Map(
      monthlyPurchaseData.map((item) => [
        item._id,
        item.amount,
      ])
    );

    const monthlyPurchaseCountMap = new Map(
      monthlyPurchaseData.map((item) => [
        item._id,
        item.count,
      ])
    );

    const labels = months.map((m) => m.label);

    const monthlyLeadsChart = {
      labels,
      datasets: [
        {
          label: "New Leads",
          data: monthKeys.map(
            (key) => monthlyLeadMap.get(key) || 0
          ),
          backgroundColor: "#3B82F6",
          borderRadius: 6,
        },
      ],
    };

    const monthlyFollowupsChart = {
      labels,
      datasets: [
        {
          label: "Follow-ups",
          data: monthKeys.map(
            (key) => monthlyFollowupMap.get(key) || 0
          ),
          borderColor: "#8B5CF6",
          backgroundColor: "rgba(139,92,246,0.15)",
          fill: true,
          tension: 0.4,
        },
      ],
    };

    const monthlyPurchasesChart = {
      labels,
      datasets: [
        {
          label: "Package Purchase Amount",
          data: monthKeys.map(
            (key) => monthlyPurchaseMap.get(key) || 0
          ),
          backgroundColor: "#10B981",
          borderRadius: 6,
        },
      ],
    };

    return res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully",

      stats: {
        totalLeads,
        totalSubUsers,
        totalFollowups,
        upcomingFollowups,
        overdueFollowups,
        totalPackagePurchases,
        totalSpent: totalSpentData[0]?.total || 0,
      },

      charts: {
        leadStatus: leadStatusChart,
        monthlyLeads: monthlyLeadsChart,
        monthlyFollowups: monthlyFollowupsChart,
        monthlyPurchases: monthlyPurchasesChart,
      },

      recentLeads,
    });

  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
    });
  }
};





