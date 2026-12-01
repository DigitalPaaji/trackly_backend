import type {Request, Response } from "express";
import Admin from "../Admin/admin.model";
import { SubUser } from "./Subuser.model";
import bcrypt from "bcryptjs"
import { emailQueue } from "../../queues/email.queue";
import jwt from "jsonwebtoken"
import mongoose from "mongoose";
import Lead from "../Leads/Leads.model";
import FollowUp from "../followups/followups.model";
export const CreateSubuser = async(req:Request,res:Response)=>{
    try {
        const admin = res.locals.admin;
        const {name,email,phone,password,permissions} = req.body;

        if (!name.trim() || !email.trim() ||  !password.trim()  ){
            return res.status(401).json({success:false,message:"Name,email and password is req"});
        }
       const getAdmin = await Admin.findById(admin._id);
        
       if(!getAdmin){
        return res.status(301).json({success:false,messge:"Admin not found"})
       }
        if(getAdmin.subusercreate==0){
         return res.status(301).json({success:false,messge:"You cant create more Sub user Coonet to Super Admin"})
        }
        const AllreadyExixts = await SubUser.exists({email:email.trim(),adminId:getAdmin._id})
         if(AllreadyExixts){
             return res.status(401).json({success:false,message:"Email Allready exist"})
         }
                       
          const hashPass = await bcrypt.hash(password,10)
          
          const  user = await SubUser.create({
            name:name.trim(),
            email:email.trim(),
            phone:phone.trim(),
            password:hashPass,
            adminId:getAdmin._id,
            permissions
          })


          
         getAdmin.subusercreate =  Number(getAdmin.subusercreate ?? 0) - 1;
       await getAdmin.save()
   
    await emailQueue.add("subUser-created",
  {
    name: user.name,
    email: user.email,
    phone: user.phone,
    password: password,
   
    permissions: JSON.stringify(user.permissions)
  },
  {
    jobId: `user-welcome-${user._id}`,
  })



return res.status(201).json({
      success: true,
      message: "Subuser created successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        permissions: user.permissions,
      },
    }); 
    } catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
    }
}


export const GetAllUser = async(req:Request,res:Response)=>{
    try {
        const admin = res.locals.admin;
        const  user = await SubUser.find({adminId:admin._id}).select("name email phone permissions").lean();
          
        return res.status(200).json({success:true,user})
    } catch (error) {
            return res.status(500).json({success:false,error})
    }
}


export const deleteSubuser = async(req:Request,res:Response)=>{
    try {
        const admin = res.locals.admin;
        const SubuserId = req.params.id;
        const isAdmin = await Admin.findById(admin._id)
          if(!isAdmin){
         return res.status(401).json({success:false,message:"Admin Not Found"})
          }
        const subuser = await SubUser.findOneAndDelete({_id:SubuserId,adminId:admin._id})
         if(!subuser){
            return res.status(401).json({success:false,message:"Subuser Not Found"})
         }
         isAdmin.subusercreate= Number(isAdmin.subusercreate) +1
          await isAdmin.save()
         return res.status(200).json({success:true,message:"Subuser Deleted"})


    } catch (error) {
        return res.status(500).json({success:false,error})
    }
}


export const loginSubUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 2. Find subuser
    const subuser = await SubUser.findOne({
      email: cleanEmail,
    }).select("+password");

    if (!subuser) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3. Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      subuser.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Check parent admin
    const admin = await Admin.findById(subuser.adminId);

    if (!admin || !admin.active) {
      return res.status(403).json({
        success: false,
        message: "Your admin account is inactive",
      });
    }

    // 5. Check admin validity
    if (!admin.validity || new Date(admin.validity) <= new Date()) {
      return res.status(403).json({
        success: false,
        message: "Your account subscription has expired",
      });
    }
    

    const token = jwt.sign(
      {
        id: subuser._id.toString(),
        email: subuser.email,
        role:"subuser"
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "1d",
      }
    );

  
    res.cookie("subuser_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

  
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        _id: subuser._id,
        name: subuser.name,
        email: subuser.email,
        permissions: subuser.permissions,
      },
    });

  } catch (error) {
    console.error("Subuser Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};




export const SubuserDashboardData = async (
  req: Request,
  res: Response
) => {
  try {
    const subuser = res.locals.subuser;

   

    const subuserId = new mongoose.Types.ObjectId(subuser._id);
    const adminId = new mongoose.Types.ObjectId(subuser.adminId);

    const now = new Date();

    // Last 6 months start date (IST)
    const currentMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) -
      330 * 60 * 1000
    );

    currentMonth.setUTCMonth(currentMonth.getUTCMonth() - 5);

    const leadFilter = {
      admin_id: adminId,
      createby: subuserId,
      createbyModel: "SubUser",
    };

    const followupFilter = {
      admin_id: adminId,
      createby: subuserId,
      createbyModel: "SubUser" as const,
    };

    // 1. Total leads
    // 2. Lead status chart
    // 3. Monthly leads chart
    // 4. Total followups
    // 5. Monthly followups chart
    // 6. Upcoming followups
    // 7. Overdue followups

    const [
      totalLeads,
      totalFollowups,
      statusData,
      monthlyLeadData,
      monthlyFollowupData,
      upcomingFollowups,
      overdueFollowups,
      recentLeads,
    ] = await Promise.all([

      // Total Leads
      Lead.countDocuments(leadFilter),

      // Total Followups created by subuser
      FollowUp.countDocuments(followupFilter),  

      // Leads by status
      Lead.aggregate([
        {
          $match: leadFilter,
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // Monthly Leads - Last 6 Months
      Lead.aggregate([
        {
          $match: {
            ...leadFilter,
            createdAt: { $gte: currentMonth, $lte: now },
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
        {
          $sort: { _id: 1 },
        },
      ]),

      // Monthly Followups - Last 6 Months
      FollowUp.aggregate([
        {
          $match: {
            ...followupFilter,
            createdAt: { $gte: currentMonth, $lte: now },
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
        {
          $sort: { _id: 1 },
        },
      ]),

      // Upcoming followups on subuser-created leads
      Lead.countDocuments({
        ...leadFilter,
        nextFollowup: { $gte: now },
      }),

      // Overdue followups
      Lead.countDocuments({
        ...leadFilter,
        nextFollowup: {
          $ne: null,
          $lt: now,
        },
      }),

      // Recent leads
      Lead.find(leadFilter)
        .select("_id fields status nextFollowup createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

    ]);

    // Fixed lead status order
    const statusLabels = [
      "new",
      "contacted",
      "interested",
      "converted",
      "lost",
    ];

    const statusCounts = statusLabels.map((status) => {
      const found = statusData.find(
        (item: any) => item._id === status
      );

      return found?.count || 0;
    });

    // Generate last 6 month labels
    const monthLabels: string[] = [];
    const monthKeys: string[] = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(currentMonth);
      date.setUTCMonth(date.getUTCMonth() + i);

      const key = `${date.getUTCFullYear()}-${String(
        date.getUTCMonth() + 1
      ).padStart(2, "0")}`;

      monthKeys.push(key);

      monthLabels.push(
        date.toLocaleDateString("en-IN", {
          month: "short",
          timeZone: "UTC",
        })
      );
    }

    // Monthly chart values
    const monthlyLeads = monthKeys.map((month) => {
      const found = monthlyLeadData.find(
        (item: any) => item._id === month
      );

      return found?.count || 0;
    });

    const monthlyFollowups = monthKeys.map((month) => {
      const found = monthlyFollowupData.find(
        (item: any) => item._id === month
      );

      return found?.count || 0;
    });

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",

      stats: {
        totalLeads,
        totalFollowups,
        upcomingFollowups,
        overdueFollowups,
      },

      charts: {

        // Doughnut Chart
        leadStatus: {
          labels: statusLabels.map(
            (item) =>
              item.charAt(0).toUpperCase() + item.slice(1)
          ),
          datasets: [
            {
              label: "Leads",
              data: statusCounts,
              backgroundColor: [
                "#3B82F6",
                "#8B5CF6",
                "#F59E0B",
                "#10B981",
                "#EF4444",
              ],
              borderWidth: 0,
            },
          ],
        },

        // Monthly Leads Bar Chart
        monthlyLeads: {
          labels: monthLabels,
          datasets: [
            {
              label: "New Leads",
              data: monthlyLeads,
              backgroundColor: "#3B82F6",
              borderRadius: 6,
            },
          ],
        },

        // Monthly Followups Line Chart
        monthlyFollowups: {
          labels: monthLabels,
          datasets: [
            {
              label: "Follow-ups",
              data: monthlyFollowups,
              borderColor: "#8B5CF6",
              backgroundColor: "rgba(139,92,246,0.15)",
              fill: true,
              tension: 0.4,
            },
          ],
        },
      },

      recentLeads,

    });

  } catch (error: any) {
    console.error("Subuser Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};







export const verifysubIUser = async (
  req: Request,
  res: Response
): Promise<void> => {

try {
   const subuser = res.locals.subuser;
   res.status(200).json({
      success: true,
      message: " Admin dashboard",
      data: subuser,
    });







} catch (error) {
    res.status(200).json({
    success: true,
    message: "Logout successful",
  }); 
}

}


export const SubuserLogout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("subuser_token", {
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
