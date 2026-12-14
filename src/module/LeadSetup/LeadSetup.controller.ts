import { Request, Response } from "express";
import LeadSetup from "./LeadSetup.model";
// import Admin from "../Admin/admin.model";
// import { SubUser } from "../Subuser/Subuser.model";
import mongoose from "mongoose";
import User from "../user/user.model";
import Sub_user from "../subUser/subuser.model";


const ALLOWED_TYPES = [
        "text",
        "textarea",
        "email",
        "number",
        "phone",
        "password",
        "url",
        "date",
        "time",
        "datetime",
        "month",
        "week",
        "color",
        "select",
        "radio",
        "checkbox",
        "paragraph",
        "divider",
];



// export const getLeadSetup = async (req: Request, res: Response) => {
//   try {
//     const adminId = res.locals.admin?._id;
//    const {id} = req.params;

//     if (!adminId) {
//       return res.status(401).json({
//         success: false,
//         message: "Unauthorized",
//       });
//     }

//     const leadSetupData = await LeadSetup.findOne({
//       admin: adminId,
//       _id:id
//     }).lean();

//     if (!leadSetupData) {
//       return res.status(404).json({
//         success: false,
//         message: "Lead setup not found",
//       });
//     }


//     return res.status(200).json({
//       success: true,
//       message: "Lead setup fetched successfully",
//       leadSetupData
//     });

//   } catch (error) {
//     console.error("Get Lead Setup Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };



export const CreateFieldsAdmin = async(req: Request, res: Response)=>{
  try {
     const userId = res.locals.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
     
    const admin = await User.findById(userId)
     if(!admin){
      return res.status(401).json({success:false,message:"Admin not Found" })
     }
 
  const leadPageActiveCount = await LeadSetup.countDocuments({user:admin._id})



  if(admin.formCount == (leadPageActiveCount-1)){
   return res.status(401).json({success:false ,message:"Upgrade your plane"})
  }
   const {title,preparedFields,assignto} = req.body;

  const show_in_table = preparedFields.filter((item : any)=>item.showInTable).map((item : any)=>item.label)
    

           const subuser = await Sub_user.findOne({admin:admin._id,_id:assignto})
     if(!subuser){
            return res.status(401).json({success:false,message:"Sub user not Found" })

     }

        const leadSetups = await LeadSetup.create({user:admin._id,title,fields:preparedFields,showInTable:show_in_table,assign_sub_user:subuser._id,createbyModel:"SubUser"})


       
        subuser.leadSetUpId.push(leadSetups._id)
      
        await subuser.save();





      return res.status(201).json({
      success: true,
      message: "SetUp created Updated"
    });

  } catch (error) {
     console.error("Get Lead Setup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}




export const getAllLeadSetup = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user?._id;
      if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
        } 

const AllForms = await LeadSetup.aggregate([
  {
    $match: {
      user: new mongoose.Types.ObjectId(userId),
    },
  },
  {
    $lookup: {
      from: "subusers",
      let: {
        assignId: "$assign_sub_user",
        model: "$createbyModel",
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$_id", "$$assignId"] },
                { $eq: ["$$model", "SubUser"] },
              ],
            },
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
          },
        },
      ],
      as: "subUserData",
    },
  },
  {
    $lookup: {
      from: "users",
      let: {
        assignId: "$assign_sub_user",
        model: "$createbyModel",
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$_id", "$$assignId"] },
                { $eq: ["$$model", "User"] },
              ],
            },
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
          },
        },
      ],
      as: "userData",
    },
  },
  {
    $addFields: {
      assign_sub_user: {
        $ifNull: [
          { $arrayElemAt: ["$subUserData", 0] },
          { $arrayElemAt: ["$userData", 0] },
        ],
      },
    },
  },
  {
    $project: {
      createdAt: 1,
      title: 1,
      leadCount: 1,
      fieldsLength: {
        $size: { $ifNull: ["$fields", []] },
      },
      assign_sub_user: 1,
    },
  },
]);

      return res.status(200).json({success:true,forms:AllForms})

  } catch (error) {
    return  res.status(500).json({success:false,message:error})
  }
}


export const editLeadSetup =async(req: Request, res: Response)=>{
  try {
     const LeadSetupId = req.params.id;
       const user = res.locals.user;
    

 const {title,preparedFields,assignto} = req.body;

  const show_in_table = preparedFields.filter((item : any)=>item.showInTable).map((item : any)=>item.label)
    
   const leadset = await LeadSetup.findOne({_id:LeadSetupId,user:user._id});
    
   if(!leadset){
    return res.status(401).json({success:false,message:"Lead setup not found"})
   }
    
leadset.title =title;
leadset.fields =preparedFields;
leadset.showInTable =show_in_table;



const oldSubUserId = leadset.assign_sub_user?.toString() || "";
    const newSubUserId = assignto?.toString() || "";

if(oldSubUserId !== newSubUserId){

  if (oldSubUserId) {
        await Sub_user.findByIdAndUpdate(oldSubUserId, {
          $pull: {
            leadSetUpId: leadset._id,
          },
        });
      }

if (newSubUserId) {
        const subuser = await Sub_user.findOne({
          _id: newSubUserId,
          admin: user._id,
        });

  if (!subuser) {
          return res.status(404).json({
            success: false,
            message: "Sub user not found",
          });
        }
   await Sub_user.findByIdAndUpdate(newSubUserId, {
          $addToSet: {
            leadSetUpId: leadset._id,
          },
        });

        leadset.assign_sub_user = subuser._id;
        leadset.createbyModel ="SubUser";
      } else {
        leadset.assign_sub_user = user._id;
        leadset.createbyModel ="User";
      }
    }





 await leadset.save()

return res.status(200).json({success:true,message:"Form setup Updated"})


  } catch (error) {
    return res.status(500).json({success:true,message:error})

  }
}







export const  getSubuserSetUp= async(req:Request,res:Response)=>{
        try {
       const LeadId = req.params.id
       const leadSetup  = await LeadSetup.findById(LeadId)
        
       if(!leadSetup){
        return res.status(200).json({success:false,message:"Lead not found"})
       }
      

       return res.status(200).json({success:true,leadSetup})

        } catch (error) {
             res.status(500).json({success:false,message:error})    
        }
}


///////////   get for user ////

export const getmySetup= async(req:Request,res:Response)=>{
        try {
       const user = res.locals.user
       const leadSetup  = await LeadSetup.findOne({user:user._id})
        
       if(!leadSetup){
        return res.status(200).json({success:false,message:"Lead not found"})
       }
      
       return res.status(200).json({success:true,leadSetup})

        } catch (error) {
             res.status(500).json({success:false,message:error})    
        }
}



export const upDateUserLeadSetUp = async(req:Request,res:Response)=>{
try {
const user = res.locals.user;
const lead_setUp = await LeadSetup.findOne({user:user._id})
if(!lead_setUp){
return res.status(200).json({success:false,message:"user not found"})
}

  const {title,preparedFields} = req.body;
  const show_in_table = preparedFields.filter((item : any)=>item.showInTable).map((item : any)=>item.label)
lead_setUp.title =title;
lead_setUp.fields =preparedFields;
lead_setUp.showInTable =show_in_table;

 await lead_setUp.save()

return res.status(200).json({success:true,message:"Form setup Updated"})
        
} catch (error) {
   return res.status(500).json({success:false,message:error})     
}
}

