import type { Request, Response } from "express";
import User from "./user.model";
import bcrypt from "bcryptjs"
import { randomInt } from "node:crypto";
import redis from "../../config/redis";
import sendSmsWhatsapp from "../../config/sendSmsWhatsapp";
import { emailQueue } from "../../queues/email.queue";
import jwt from "jsonwebtoken"
import ExixtUser from "../ExixtUserModel/Exixtusermodel";
import SuperAdmin from "../SuperAdmin/superAdmin.Model";
import LeadSetup, { ILeadField } from "../LeadSetup/LeadSetup.model";
import Lead from "../Leads/Leads.model";
import FollowUp from "../followups/followups.model";
import sendNormalSms from "../../config/sendNormalSms";



export const SendOtpFormAdmin = async (req: Request,res: Response) => {
  try {
    const { phone, password, name,email } = req.body;

    if (
      !name || !email ||
      !phone ||
      !password ||
      typeof phone !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name,Email ,Phone and password are required.",
      });
    }

    // 2. Length validation
    if (phone.length > 12 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    // 3. Phone validation (India)
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    // 4. Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    // 5. Business name validation

    // 6. Check existing client
   const alreadyExists = await ExixtUser.findOne({
  $or: [
    { email },
    { phone }
  ]
});

    if (alreadyExists) {
      return res.status(409).json({
        success: false,
        message: "An account with this Phone Number already exists.",
      });
    }

    // 7. Generate OTP
    const otp = randomInt(100000, 1000000).toString();
    // const otp = `123456`

    const cacheKey = `crm-client-verify:${phone}`;

    // 8. Save OTP in Redis for 5 minutes
    await redis.set(cacheKey, otp,"EX",300);

    // 9. Send OTP using Authkey
    const smsResult = await sendNormalSms(phone, otp);
    // const smsResult = await sendSmsWhatsapp(phone, otp);

    if (!smsResult.success) {
      await redis.del(cacheKey);

      return res.status(502).json({
        success: false,
        message: "Unable to send OTP. Please try again.",
      });
    }
    

  
    return res.status(200).json({
      success: true,
      message: "OTP sent successfully.",
    });
  } catch (error) {
     return res.status(401).json({success:false,message:error})
  }
};



const getLeadFields = (bizcategory: string): ILeadField[] => {
  const categoryFields: Record<string, string[]> = {
    "Retail & Shopping": [
      "Customer Name",
      "Product Name",
      "Quantity",
      "Budget",
    ],
    "Restaurant & Food": [
      "Customer Name",
      "Food Item",
      "Quantity",
      "Delivery Address",
    ],
    "Healthcare & Medical": [
      "Patient Name",
      "Service Required",
      "Appointment Date",
      "Phone Number",
    ],
    "Education & Training": [
      "Student Name",
      "Course Name",
      "Qualification",
      "Phone Number",
    ],
    "Real Estate": [
      "Customer Name",
      "Property Type",
      "Location",
      "Budget",
    ],
    "Travel & Tourism": [
      "Traveler Name",
      "Destination",
      "Travel Date",
      "Number of Travelers",
    ],
    "Beauty & Wellness": [
      "Customer Name",
      "Service Name",
      "Appointment Date",
      "Phone Number",
    ],
    "Professional Services": [
      "Client Name",
      "Service Required",
      "Project Details",
      "Budget",
    ],
    "Automobile & Automotive": [
      "Customer Name",
      "Vehicle Name",
      "Service Required",
      "Budget",
    ],
    "Manufacturing & Industry": [
      "Company Name",
      "Product Required",
      "Quantity",
      "Budget",
    ],
    "IT & Software": [
      "Client Name",
      "Software Required",
      "Project Details",
      "Budget",
    ],
    Other: [
      "Full Name",
      "Email",
      "Phone Number",
      "Message",
    ],
  };

  const selectedFields =  categoryFields[`${bizcategory}`] || categoryFields.Other;

  return selectedFields.map((label, index) => ({
    label,
    type: "text",
    required: index === 0,
    options: [],
    placeholder: `Enter ${label}`,
    disabled: false,
    unique: false,
    showInTable: true,
  }));
};
export const verifyOtpFormAdmin = async (
  req: Request,
  res: Response,

) => {
  try {
    const { name, phone, password, otp ,email,adminId,bizcategory } = req.body;
    if (!name || !phone || !password || !otp || !email ||  !bizcategory) {
      return res.status(400).json({
        success: false,
        message: "Name ,Email, password , Business Category and Otp are required.",
      });
    }

    if (phone.length > 12 || name.length > 50 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    if (password.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const alreadyExists = await ExixtUser.findOne({email,phone });

    if (alreadyExists) {
      return res.status(409).json({
        success: false,
        message: "An account with this Phone Number already exists.",
      });
    }

    const cacheKey = `crm-client-verify:${phone}`;

    const getOtp = await redis.get(cacheKey);

    if (!getOtp) {
      return res.status(409).json({
        success: false,
        message: "Expired Otp.",
      });
    }
    if (getOtp.toString() !== otp.toString()) {
      return res.status(409).json({
        success: false,
        message: "Invalied Otp.",
      });
    }

     let superadmin = await SuperAdmin.findOne({defaule:true})       
    
      if(adminId){
        const otheradmin = await SuperAdmin.findOne({_id:adminId}) 
        if(otheradmin){
          superadmin=otheradmin
        }
      }
   



    const hashPassword = await bcrypt.hash(password, 10);

const validDate = new Date();
     validDate.setMonth(validDate.getMonth() + 2);



   const user =await User.create({
      name,
      email,
      phone,
      password: hashPassword,
      validity: validDate,
      bizcategory,
      sup_admin:superadmin._id,
    });
    await ExixtUser.create({  email,
      phone,role:"user"})

   superadmin.usercreated.push(user._id)

   await superadmin.save()

   
 
   const fields = getLeadFields(bizcategory);
 

 const show_in_table = fields.filter((field) => field.showInTable).map((field) => field.label);

   await LeadSetup.create({
         user: user._id,
          fields,
          showInTable: show_in_table,
              title: "First Form",
              assign_sub_user:user._id,
              createbyModel:"User"
 
});



    await emailQueue.add("admin-created",{name: user.name,
    email: user.email,
    phone: user.phone,
    password: password,
    validity: user.validity,
  },
  {
    jobId: `admin-welcome-${user._id}`,
  })



    await redis.del(cacheKey);

    return res.status(201).json({
      success: true,
      message: "Admin Created",
    });
    
  } catch (error) {
    console.log(error)
      return res.status(500).json({
      success: false,
      message: error,
    });
  }
};



export const LoginUser =async(req:Request,res:Response)=>{
try {
    const {email,password}=req.body;

if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });  
      return;
    }
  const cleanEmail = email.trim().toLowerCase();
   const user = await User.findOne({email:cleanEmail}).select("+password");

   if(!user){
      return res.status(401).json({success:"false",message:"Invalid email and password"})
   }

const matchpassword = await bcrypt.compare(password,user.password)
      
if(!matchpassword){
  return res.status(401).json({success:"false",message:"Invalid email and password"})
}


   if(user.status=="processing"){
      return res.status(200).json({success:"false",message:"User in Processing",code:"003" })

   }
    if(user.status=="rejected"){
      return res.status(200).json({success:"false",message:"User in rejected",code:"004",reject_reson:user.reject_reson   })

   }

    const secret = process.env.JWT_SECRET;

        if (!secret) {
       throw new Error("JWT_SECRET is not configured");
          }


  const token = jwt.sign({id: user._id,email:user.email,role:user.role},secret,{ expiresIn: "7d" } );

      
 res.cookie("user_auth", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });





return res.status(200).json({success:true,message:"User Login",path:user.role})








} catch (error) {
   res.status(200).json({success:false,message:error})
}
}

export const getUser = async (req:Request,res:Response)=>{
  try {
     const user = res.locals.user;

   res.status(200).json({
      success: true,
      message: "User dashboard",
      data: user,
    });
    
  } catch (error) {
     res.status(200).json({
    success: true,
    message: "Logout successful",
  });
  }
}


export const GetUserByNumber = async (req:Request,res:Response)=>{
  try {
    const userNumber = req.params.phone;
    const user = await User.findOne({phone:userNumber}).select("wallet name email phone role ");
     if(!user){
      return res.status(400).json({success:false,message:"User Not Found"})
     }   
  
     return res.status(200).json({success:true,user})
  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}



export const rechargeUser = async(req:Request,res:Response)=>{
  try {
    const userID = req.params.id;
  const {amount} = req.body
const user = await User.findById(userID);
if(!user){
return res.status(401).json({success:false,message:"User not found"})
}

   user.wallet= user.wallet + Number(amount)
     
 await user.save()

 return res.status(200).json({success:true,message:"Recharge updated"})

  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}







export const getUserData_DashBoard = async (
  req: Request,
  res: Response
) => {
  try {
    const user = res.locals.user;

    if (!user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const userId = user._id;

    // Date range: last 12 months
    const now = new Date();
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    const [
      userData,
      totalLeads,
      totalFollowups,
      leadStatus,
      monthlyLeads,
      monthlyFollowups,
      recentLeads,
    ] = await Promise.all([

      // User details + SuperAdmin
      User.findById(userId)
        .select("-password")
        .populate({
          path: "sup_admin",
          select: "name email phone",
        })
        .lean(),

      // Total leads
      Lead.countDocuments({
        createby: userId,
      }),

      // Total followups
      FollowUp.countDocuments({
        createby: userId,
      }),

      // Leads grouped by status
      Lead.aggregate([
        {
          $match: {
            createby: userId,
          },
        },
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
            createby: userId,
            createdAt: { $gte: startDate, $lte: now },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      // Monthly followups
      FollowUp.aggregate([
        {
          $match: {
            createby: userId,
            createdAt: { $gte: startDate, $lte: now },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      // Recent leads
      Lead.find({
        createby: userId,
      })
        .select("_id fields status nextFollowup createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate all 12 months, including months with zero records
    const months = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(
        startDate.getFullYear(),
        startDate.getMonth() + index,
        1
      );

      return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        label: date.toLocaleString("en-US", {
          month: "short",
          year: "numeric",
        }),
      };
    });

    const formatMonthlyData = (data: any[]) => {
      return months.map((month) => {
        const found = data.find(
          (item) =>
            item._id.year === month.year &&
            item._id.month === month.month
        );

        return found?.count || 0;
      });
    };

    // Include statuses with zero count
    const statuses = [
      "new",
      "contacted",
      "interested",
      "converted",
      "lost",
    ];

    const statusData = statuses.map((status) => ({
      status,
      count:
        leadStatus.find((item) => item._id === status)?.count || 0,
    }));

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",

      user: userData,

      stats: {
        totalLeads,
        totalFollowups,

        leadsByStatus: statusData,
      },

      charts: {
        monthlyLeads: {
          labels: months.map((month) => month.label),
          data: formatMonthlyData(monthlyLeads),
        },

        monthlyFollowups: {
          labels: months.map((month) => month.label),
          data: formatMonthlyData(monthlyFollowups),
        },

        leadsByStatus: {
          labels: statusData.map((item) => item.status),
          data: statusData.map((item) => item.count),
        },
      },

      recentLeads,
    });

  } catch (error: any) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};



export const logoutUser = async(  req: Request,res: Response)=>{
try {
  
 res.clearCookie("user_auth", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({success:true,message:"Logout"})

} catch (error) {
  return res.status(500).json({success:false,message:error})
}
}




export const getAllUserForSuperAdmin = async ( req: Request,res: Response) => {
  try {
    const super_Admin = res.locals.superAdmin;

    if (!super_Admin?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized Super Admin",
      });
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 20, 1),
      100
    );
   const roletype = req.query.role || "user"
    const skip = (page - 1) * limit;
    const search = String(req.query.search || "").trim();

    const filter: any = {
      sup_admin: super_Admin._id,
      role:roletype
    };

  


    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("name email phone status validity bizcategory wallet")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",

      data: users,

      pagination: {
        total: totalUsers,
        page,
        limit,
        totalPages: Math.ceil(totalUsers / limit),
        hasNextPage: page * limit < totalUsers,
        hasPrevPage: page > 1,
      },
    });

  } catch (error: any) {
    console.error("Get Super Admin Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};




export const creatUserBySuperAdmin = async (
  req: Request,
  res: Response,

) => {
  try {
     const adminId = res.locals.superAdmin._id;
    const { name, phone, password,email,bizcategory } = req.body;
    if (!name || !phone || !password || !email ||  !bizcategory) {
      return res.status(400).json({
        success: false,
        message: "Name ,Email, password , Business Category and Otp are required.",
      });
    }

    if (phone.length > 12 || name.length > 50 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    if (password.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const alreadyExists = await ExixtUser.findOne({email,phone });

    if (alreadyExists) {
      return res.status(409).json({
        success: false,
        message: "An account with this Phone Number already exists.",
      });
    }

  

   

     let superadmin = await SuperAdmin.findById(adminId)       
    
   
   



    const hashPassword = await bcrypt.hash(password, 10);

const validDate = new Date();
     validDate.setMonth(validDate.getMonth() + 2);



   const user =await User.create({
      name,
      email,
      phone,
      password: hashPassword,
      validity: validDate,
      bizcategory,
      sup_admin:superadmin._id,
    });
    await ExixtUser.create({  email,
      phone,role:"user"})

   superadmin.usercreated.push(user._id)

   await superadmin.save()


const fields = getLeadFields(bizcategory);

 const show_in_table = fields.filter((field) => field.showInTable).map((field) => field.label);

   await LeadSetup.create({
         user: user._id,
          fields,
          showInTable: show_in_table,
              title: "First Form",
              assign_sub_user:user._id,
              createbyModel:"User"
 
});



    await emailQueue.add("admin-created",{name: user.name,
    email: user.email,
    phone: user.phone,
    password: password,
    validity: user.validity,
  },
  {
    jobId: `admin-welcome-${user._id}`,
  })





    return res.status(201).json({
      success: true,
      message: "User Created",
    });
    
  } catch (error) {
    console.log(error)
      return res.status(500).json({
      success: false,
      message: error,
    });
  }
};


export const  makeUserAdmin = async(req:Request,res:Response )=>{
  try {
   const userId = req.params.id;
    
   const getuser = await User.findById(userId);
   if(!getuser){
    return res.status(400).json({success:false,message:"User not found"})
   }

   const exixt = await ExixtUser.findOne({email:getuser.email,phone:getuser.phone,role:"user"})
   if(!exixt){
    return res.status(200).json({success:false,message:"User not found"})
   }
 
    
   getuser.role="admin"
   getuser.selectPackage=null
   getuser.createbyModel="AdminPackage"
   getuser.formCount = 3

   exixt.role ="admin"
   await exixt.save()
   await getuser.save()
  return res.status(200).json({success:true,message:"User make Admin "})

    
  } catch (error) {
    return res.status(400).json({success:false,message:error})
  }
}




///////admin/.

export const getAdmin = async (req:Request,res:Response)=>{
  try {
     const user = res.locals.user;

   res.status(200).json({
      success: true,
      message: "Admin dashboard",
      data: user,
    });
    
  } catch (error) {
     res.status(200).json({
    success: true,
    message: "Logout successful",
  });
  }
}



export const getAdmin_DashBoard = async (
  req: Request,
  res: Response
) => {
  try {
    const user = res.locals.user;

    if (!user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const userId = user._id;

    // Date range: last 12 months
    const now = new Date();
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    const [
      userData,
      totalLeads,
      totalFollowups,
      leadStatus,
      monthlyLeads,
      monthlyFollowups,
      recentLeads,
    ] = await Promise.all([

      // User details + SuperAdmin
      User.findById(userId)
        .select("-password")
        .populate({
          path: "sup_admin",
          select: "name email phone",
        })
        .lean(),

      // Total leads
      Lead.countDocuments({
        User_Id: userId,
      }),

      // Total followups
      FollowUp.countDocuments({
        User_Id: userId,
      }),

      // Leads grouped by status
      Lead.aggregate([
        {
          $match: {
            User_Id: userId,
          },
        },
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
            User_Id: userId,
            createdAt: { $gte: startDate, $lte: now },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      // Monthly followups
      FollowUp.aggregate([
        {
          $match: {
            User_Id: userId,
            createdAt: { $gte: startDate, $lte: now },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      // Recent leads
      Lead.find({
        User_Id: userId,
      })
        .select("_id fields status nextFollowup createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate all 12 months, including months with zero records
    const months = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(
        startDate.getFullYear(),
        startDate.getMonth() + index,
        1
      );

      return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        label: date.toLocaleString("en-US", {
          month: "short",
          year: "numeric",
        }),
      };
    });

    const formatMonthlyData = (data: any[]) => {
      return months.map((month) => {
        const found = data.find(
          (item) =>
            item._id.year === month.year &&
            item._id.month === month.month
        );

        return found?.count || 0;
      });
    };

    // Include statuses with zero count
    const statuses = [
      "new",
      "contacted",
      "interested",
      "converted",
      "lost",
    ];

    const statusData = statuses.map((status) => ({
      status,
      count:
        leadStatus.find((item) => item._id === status)?.count || 0,
    }));

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",

      user: userData,

      stats: {
        totalLeads,
        totalFollowups,

        leadsByStatus: statusData,
      },

      charts: {
        monthlyLeads: {
          labels: months.map((month) => month.label),
          data: formatMonthlyData(monthlyLeads),
        },

        monthlyFollowups: {
          labels: months.map((month) => month.label),
          data: formatMonthlyData(monthlyFollowups),
        },

        leadsByStatus: {
          labels: statusData.map((item) => item.status),
          data: statusData.map((item) => item.count),
        },
      },

      recentLeads,
    });

  } catch (error: any) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};



export const logoutAdmin = async(  req: Request,res: Response)=>{
try {
  
 res.clearCookie("user_auth", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({success:true,message:"Logout"})

} catch (error) {
  return res.status(500).json({success:false,message:error})
}
}
