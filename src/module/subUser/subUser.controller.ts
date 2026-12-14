import type { Request, Response } from "express";
import Sub_user from "./subuser.model";
import User from "../user/user.model";
import ExixtUser from "../ExixtUserModel/Exixtusermodel";
import bcrypt from "bcryptjs"
import Lead from "../Leads/Leads.model";
import FollowUp, { IFollowUp } from "../followups/followups.model";




export const GetMySubUser = async(req:Request,res:Response)=>{
    try {
     const user = res.locals.user;
     const subUser= await Sub_user.find({admin:user._id})
     
     return res.status(200).json({success:true,subUser})
        
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

export const createUser = async(req:Request,res:Response)=>{
try {
   const admin = res.locals.user;
  const {name,email,phone,password} = req.body;

        if (!name.trim() || !email.trim() ||  !password.trim()  ){
            return res.status(401).json({success:false,message:"Name,email and password is req"});
        }
        const getAdmin = await User.findOne({_id:admin._id,role:"admin"});
            
         const AllReadyCount = await Sub_user.countDocuments({admin:admin._id});
         
         if(AllReadyCount >= getAdmin.formCount){
            return res.status(401).json({success:false,message:`User limit only ${getAdmin.formCount}`})
         }
              
          const AllreadyExixts = await ExixtUser.exists({email:email.trim(),phone:phone})
        if(AllreadyExixts){return res.status(401).json({success:false,message:"Email and Phone Allready exist"})}

      const hashpass = await bcrypt.hash(password,10)

     const subUser = await Sub_user.create({name,email,phone,password:hashpass,admin:getAdmin._id,sup_admin:getAdmin.sup_admin})
       await ExixtUser.create({email,phone,role:"sub_user"})
    



  return res.status(201).json({success:true,message:"Sub user Create",data:subUser})


    
} catch (error) {
 return res.status(500).json({success:false,message:error})
}
}


export const DeleteSubUser = async(req:Request,res:Response)=>{
try {
   const admin = res.locals.user;
   const subUserId = req.params.id

   const getSubUser = await  Sub_user.findById(subUserId);
       
   if(!getSubUser){
    return res.status(401).json({success:false,message:"Sub User Not Found"})
   }
   
   const deletExixt = await ExixtUser.findOneAndDelete({email:getSubUser.email,phone:getSubUser.phone,role:"sub_user"})


if(!deletExixt){
    return res.status(401).json({success:false,message:"Sub User Not Found"})
   }
 await getSubUser.deleteOne()


 return res.status(200).json({success:true,message:"Sub User deleted"})






  return res.status(201).json({success:true,message:"Sub user Create"})


    
} catch (error) {
 return res.status(500).json({success:false,message:error})
}
}



export const getSubUser = async(req:Request,res:Response)=>{
  try {
const subuser = res.locals.subuser;


return res.status(200).json({success:true,subuser})


    
  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}

export const logoutSubUser = async(  req: Request,res: Response)=>{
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


export const getSubUserDashboardData = async (
  req: Request,
  res: Response
) => {
  try {
    const subuser = res.locals.subuser;

    if (!subuser?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized SubUser",
      });
    }

    const subuserId = subuser._id;

    // Date ranges
    const now = new Date();

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    // Last 12 months
    const twelveMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    const leadFilter = {
      createby: subuserId,
      createbyModel: "SubUser",
    };

    const followupFilter : any  = {
      createby: subuserId,
      createbyModel: "SubUser",
    };

    // 1. Total leads
    const totalLeads = await Lead.countDocuments(leadFilter);

    // 2. Leads grouped by status
    const statusData = await Lead.aggregate([
      {
        $match: leadFilter,
      },
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 },
        },
      },
    ]);

    const statuses = [
      "new",
      "contacted",
      "interested",
      "converted",
      "lost",
    ];

    const statusCounts: Record<string, number> = {};

    statuses.forEach((status) => {
      statusCounts[status] =
        statusData.find((item) => item._id === status)?.total || 0;
    });

    // 3. Monthly leads for last 12 months
    const monthlyData = await Lead.aggregate([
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

    const monthlyLeads = [];

    for (let i = 0; i < 12; i++) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 11 + i,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = monthlyData.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month
      );

      monthlyLeads.push({
        month: date.toLocaleString("en-US", {
          month: "short",
        }),
        year,
        total: found?.total || 0,
      });
    }

    // 4. Total followups
    const totalFollowups = await FollowUp.countDocuments(
      followupFilter
    );

    
    const todayFollowups = await Lead.countDocuments({
      ...leadFilter,
      nextFollowup: {
        $gte: todayStart,
        $lt: tomorrowStart,
      },
    });

    // 6. Upcoming followups (after today)
    const upcomingFollowups = await Lead.countDocuments({
      ...leadFilter,
      nextFollowup: {
        $gte: tomorrowStart,
      },
    });

    // 7. Overdue followups
    const overdueFollowups = await Lead.countDocuments({
      ...leadFilter,
      nextFollowup: {
        $lt: todayStart,
      },
    });

    // 8. Recent leads
    const recentLeads = await Lead.find(leadFilter)
      .select(
        "_id fields status createdAt nextFollowup lastFollowup"
      )
      .populate("lastFollowup", "note createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // 9. Recent followup activity
    const recentFollowups = await FollowUp.find(followupFilter)
      .populate("lead_id", "fields status")
      .select("_id note lead_id createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return res.status(200).json({
      success: true,
      message: "SubUser dashboard data fetched successfully",

      data: {
        cards: {
          totalLeads,
          totalFollowups,
          todayFollowups,
          upcomingFollowups,
          overdueFollowups,
        },

        charts: {
          statusChart: {
            labels: statuses,
            datasets: [
              {
                label: "Total Leads",
                data: statuses.map(
                  (status) => statusCounts[status]
                ),
              },
            ],
          },

          monthlyChart: {
            labels: monthlyLeads.map(
              (item) => `${item.month} ${item.year}`
            ),
            datasets: [
              {
                label: "Monthly Leads",
                data: monthlyLeads.map(
                  (item) => item.total
                ),
              },
            ],
          },
        },

        recentLeads,
        recentFollowups,
      },
    });

  } catch (error: any) {
    console.error("SubUser Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};
