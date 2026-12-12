import { Request, Response } from "express";
import LeadSetup from "./LeadSetup.model";
// import Admin from "../Admin/admin.model";
// import { SubUser } from "../Subuser/Subuser.model";
import mongoose from "mongoose";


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



// export const CreateFields = async(req: Request, res: Response)=>{
//   try {
//      const adminId = res.locals.admin?._id;

//     if (!adminId) {
//       return res.status(401).json({
//         success: false,
//         message: "Unauthorized",
//       });
//     }
     
//     const admin = await Admin.findById(adminId)
//      if(!admin){
//       return res.status(401).json({success:false,message:"Admin not Found" })
//      }
 

//   if(admin.leadpageCount == admin.leadpageActive.length){
//    return res.status(401).json({success:false ,message:"Upgrade your plane"})
//   }
//    const {title,preparedFields,assignto} = req.body;

//   const show_in_table = preparedFields.filter((item : any)=>item.showInTable).map((item : any)=>item.label)
    

//            const subuser = await SubUser.findOne({adminId:admin._id,_id:assignto})
//      if(!subuser){
//             return res.status(401).json({success:false,message:"Sub user not Found" })

//      }

//         const leadSetups = await LeadSetup.create({admin:admin._id,title,fields:preparedFields,assignto,showInTable:show_in_table})


//         admin.leadpageActive.push(leadSetups._id);
//         subuser.formpages.push(leadSetups._id)
//         await admin.save();
//         await subuser.save();





//       return res.status(201).json({
//       success: true,
//       message: "SetUp created Updated"
//     });

//   } catch (error) {
//      console.error("Get Lead Setup Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// }




// export const getAllLeadSetup = async (req: Request, res: Response) => {
//   try {
//     const adminId = res.locals.admin?._id;
//       if (!adminId) {
//       return res.status(401).json({
//         success: false,
//         message: "Unauthorized",
//       });
//         } 

//    const AllForms = await LeadSetup.aggregate([
//   {
//     $match: {
//       admin: new mongoose.Types.ObjectId(adminId)
//     }
//   },
//   {
//     $project: {
//       assignto: 1,
//       createdAt: 1,
//       title: 1,
//       leadCount: 1,
//       fieldsLength: {
//         $size: { $ifNull: ["$fields", []] }
//       }
//     }
//   },
//   {
//     $lookup: {
//       from: "subusers",
//       localField: "assignto",
//       foreignField: "_id",
//       as: "assignto"
//     }
//   },
//   {
//     $unwind: {
//       path: "$assignto",
//       preserveNullAndEmptyArrays: true
//     }
//   },
//   {
//     $project: {
//       assignto: "$assignto.name",
//       createdAt: 1,
//       title: 1,
//       leadCount: 1,
//       fieldsLength: 1
//     }
//   }
// ]);

//       return res.status(200).json({success:true,forms:AllForms})

//   } catch (error) {
//     return  res.status(500).json({success:false,message:error})
//   }
// }


// export const editLeadSetup =async(req: Request, res: Response)=>{
//   try {
//      const LeadSetupId = req.params.fieldId;
      
//      const adminId = res.locals.admin?._id;
//       if (!adminId) {
//       return res.status(401).json({
//         success: false,
//         message: "Unauthorized",
//       });
//     } 

//  const {title,preparedFields,assignto} = req.body;

//   const show_in_table = preparedFields.filter((item : any)=>item.showInTable).map((item : any)=>item.label)
    

//            const subuser = await SubUser.findOne({adminId:adminId,_id:assignto})
//      if(!subuser){
//             return res.status(401).json({success:false,message:"Sub user not Found" })

//      }
//    const leadset = await LeadSetup.findOne({_id:LeadSetupId,admin:adminId});
    
//    if(!leadset){
//     return res.status(401).json({success:false,message:"Lead setup not found"})
//    }
    
// leadset.title =title;
// leadset.fields =preparedFields;
// leadset.showInTable =show_in_table;
// leadset.assignto =assignto;

//  await leadset.save()

// return res.status(200).json({success:true,message:"Form setup Updated"})


//   } catch (error) {
//     return res.status(500).json({success:true,message:error})

//   }
// }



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

