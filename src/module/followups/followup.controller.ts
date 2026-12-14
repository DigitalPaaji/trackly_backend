
import { Request, Response } from "express";
import FollowUp from "./followups.model";
import Lead from "../Leads/Leads.model";
import LeadSetup from "../LeadSetup/LeadSetup.model";





export const AddFollowUser= async(req: Request, res: Response)=>{
    try {
        const {note,nextFollowupsData,leadId}= req.body;
         const user = res.locals.user;
      
        const createby=user._id;
        const createbyModel="User";


    const myLead = await Lead.findOne({_id:leadId,createby:user._id})
    if(!myLead){
      return res.status(401).json({success:false,message:"Lead not found"})
    }
    const followup = await  FollowUp.create({admin_id:null,createby,createbyModel,lead_id:leadId,note:note})
    
    
    myLead.lastFollowup = followup?._id;
    if(nextFollowupsData){

        myLead.nextFollowup = nextFollowupsData;
    }
    else{
      myLead.nextFollowup=null   
    }
    await myLead.save()
  
  return res.status(201).json({success:true,message:"Follow up Add",followup })  

    } catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
    }
}


export const getFollowupsUser= async(req: Request, res: Response)=>{
try {
    const leadID = req.params.id
    const user = res.locals.user;

 
  const followups = await FollowUp.find({createby:user._id,lead_id:leadID}).populate("createby","name")

   return res.status(200).json({success:true,followups})


} catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
}

}


export const deleteFollowupUser = async(req:Request,res:Response)=>{
    try {
        const followupId = req.params.id
          const user = res.locals.user;
       await FollowUp.findOneAndDelete({_id:followupId,createby:user._id});
       return res.status(200).json({success:true,message:"deleted"})


    } catch (error) {
        return res.status(500).json({success:false,message:error})  
    }
}

export const getUpComingFollowupsUser= async(req:Request,res:Response)=>{
  try {
     const user = res.locals.user;
  

    const type = String(req.query.type || "today");
      const now = new Date();

    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    if (type === "today") {
       start.setDate(start.getDate()-1);
      end.setDate(end.getDate() + 1);
    } 
    else if (type === "tomorrow") {
      start.setDate(start.getDate()+1);
      end.setDate(end.getDate() + 2);
    } 
    else if (type === "this_week") {
      const day = start.getDay();

      // Monday as first day of week
      const diff = day === 0 ? -6 : 1 - day;

      start.setDate(start.getDate() + diff);
      end.setTime(start.getTime());
      end.setDate(end.getDate() + 7);
    } 
    else {
      return res.status(400).json({
        success: false,
        message: "Invalid type. Use today, tomorrow or this_week",
      });
    }
     const leadTable = await LeadSetup.findOne({
          user: user._id,
        }).lean();

       if(!leadTable){
          return res.status(404).json({
            success: false,
            message: "Lead setup not found",
          });
       }
        const filter: any = {
       createby:user._id,
      nextFollowup: {
        $gte: start,
        $lt: end,
      },
    };
        const status = String(req.query.status || "").trim();

     if (status) {
      filter.status = status;
    }

      const allLeads = await Lead.find(filter)
      .select("_id fields nextFollowup status updatedAt lastFollowup").populate("lastFollowup","note createdAt")
      .sort({ nextFollowup: 1 })
      .lean();

    // Format visible fields
    const visibleFields = leadTable.showInTable || [];

    const formattedLeads = allLeads.map((lead: any) => {
      const fields: Record<string, string> = {};

      visibleFields.forEach((item: string) => {
        fields[item] = lead.fields?.get
          ? lead.fields.get(item) || ""
          : lead.fields?.[item] || "";
      });

      return {
        ...lead,
        fields,
      };
    });

    

   return res.status(200).json({
      success: true,
      message: "Follow-ups fetched successfully",
      type,
      dateRange: {
        start,
        end,
      },
      total: formattedLeads.length,
      data: formattedLeads,
    });


  } catch (error) {
            return res.status(500).json({success:false,message:error})  

  }
}





export const AddFollowAdmin= async(req: Request, res: Response)=>{
    try {
        const {note,nextFollowupsData,leadId}= req.body;
         const user = res.locals.user;
      
        const createby=user._id;
        const createbyModel="User";


     const myLead = await Lead.findOne({_id:leadId})
    if(!myLead){
      return res.status(401).json({success:false,message:"Lead not found"})
    }
    const followup = await  FollowUp.create({admin_id:null,User_Id:createby,createby,createbyModel,lead_id:leadId,note:note})
    
    myLead.lastFollowup = followup?._id;
    if(nextFollowupsData){

        myLead.nextFollowup = nextFollowupsData;
    }
    else{
      myLead.nextFollowup=null   
    }
    await myLead.save()
  
  return res.status(201).json({success:true,message:"Follow up Add",followup })  

    } catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
    }
}



export const getFollowupsAdmin= async(req: Request, res: Response)=>{
try {
    const leadID = req.params.id
    const user = res.locals.user;

 
  const followups = await FollowUp.find({User_Id:user._id,lead_id:leadID}).populate("createby","name")

   return res.status(200).json({success:true,followups})


} catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
}

}



export const deleteFollowupAdmin = async(req:Request,res:Response)=>{
    try {
        const followupId = req.params.id
          const user = res.locals.user;
       await FollowUp.findOneAndDelete({_id:followupId,User_Id:user._id});
       return res.status(200).json({success:true,message:"deleted"})


    } catch (error) {
        return res.status(500).json({success:false,message:error})  
    }
}

export const getUpComingFollowupsAdmin= async(req:Request,res:Response)=>{
  try {
     const user = res.locals.user;
  

    const type = String(req.query.type || "today");
      const now = new Date();

    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
     if (type === "today") {
       start.setDate(start.getDate()-1);
      end.setDate(end.getDate() + 1);
    } 
    else if (type === "tomorrow") {
      start.setDate(start.getDate()+1);
      end.setDate(end.getDate() + 2);
    } 
    else if (type === "this_week") {
      const day = start.getDay();

      // Monday as first day of week
      const diff = day === 0 ? -6 : 1 - day;

      start.setDate(start.getDate() + diff);
      end.setTime(start.getTime());
      end.setDate(end.getDate() + 7);
    } 
    else {
      return res.status(400).json({
        success: false,
        message: "Invalid type. Use today, tomorrow or this_week",
      });
    }
     const leadTable = await LeadSetup.find({
          user: user._id,
        }).lean();

       if(!leadTable){
          return res.status(404).json({
            success: false,
            message: "Lead setup not found",
          });
       }
        const filter: any = {
       User_Id:user._id,
      nextFollowup: {
        $gte: start,
        $lt: end,
      },
    };
        const status = String(req.query.status || "").trim();

     if (status) {
      filter.status = status;
    }

      const allLeads = await Lead.find(filter)
      .select("_id fields nextFollowup status updatedAt lastFollowup").populate("lastFollowup","note createdAt")
      .sort({ nextFollowup: 1 })
      .lean();

    // Format visible fields
   const visibleFields = [
  ...new Set(
    leadTable.flatMap((item: any) => item.showInTable || [])
  ),
];



 const formattedLeads = allLeads.map((lead: any) => {
  const fields: Record<string, string> = {};

  visibleFields.forEach((item: string) => {
    fields[item] = lead.fields?.get
      ? lead.fields.get(item) || ""
      : lead.fields?.[item] || "";
  });

  return {
    ...lead,
    fields,
  };
});

    

   return res.status(200).json({
      success: true,
      message: "Follow-ups fetched successfully",
      type,
      dateRange: {
        start,
        end,
      },
      total: formattedLeads.length,
      data: formattedLeads,
    });


  } catch (error) {
            return res.status(500).json({success:false,message:error})  

  }
}



export const AddFollowSubuser= async(req: Request, res: Response)=>{
    try {
        const {note,nextFollowupsData,leadId}= req.body;
         const subuser = res.locals.subuser;
      
        const createby=subuser._id;
        const createbyModel="User";


     const myLead = await Lead.findOne({_id:leadId})
    if(!myLead){
      return res.status(401).json({success:false,message:"Lead not found"})
    }
    const followup = await  FollowUp.create({admin_id:null,User_Id:subuser.admin,createby,createbyModel,lead_id:leadId,note:note})
    
    myLead.lastFollowup = followup?._id;
    if(nextFollowupsData){

        myLead.nextFollowup = nextFollowupsData;
    }
    else{
      myLead.nextFollowup=null   
    }
    await myLead.save()
  
  return res.status(201).json({success:true,message:"Follow up Add",followup })  

    } catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
    }
}


export const getFollowupsSubUser = async(req: Request, res: Response)=>{
try {
    const leadID = req.params.id
    const subuser = res.locals.subuser;

 
  const followups = await FollowUp.find({User_Id:subuser.admin,lead_id:leadID}).populate("createby","name")

   return res.status(200).json({success:true,followups})


} catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
}

}


export const deleteFollowupSubUser = async(req:Request,res:Response)=>{
    try {
        const followupId = req.params.id
        const subuser = res.locals.subuser;
         await FollowUp.findOneAndDelete({_id:followupId,User_Id:subuser.admin});
       return res.status(200).json({success:true,message:"deleted"})


    } catch (error) {
        return res.status(500).json({success:false,message:error})  
    }
}





export const getUpComingFollowupsSubUsers= async(req:Request,res:Response)=>{
  try {
     const subuser = res.locals.subuser;
  

    const type = String(req.query.type || "today");
      const now = new Date();

    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    if (type === "today") {
       start.setDate(start.getDate()-1);
      end.setDate(end.getDate() + 1);
    } 
    else if (type === "tomorrow") {
      start.setDate(start.getDate()+1);
      end.setDate(end.getDate() + 2);
    } 
    else if (type === "this_week") {
      const day = start.getDay();

      // Monday as first day of week
      const diff = day === 0 ? -6 : 1 - day;

      start.setDate(start.getDate() + diff);
      end.setTime(start.getTime());
      end.setDate(end.getDate() + 7);
    } 
    else {
      return res.status(400).json({
        success: false,
        message: "Invalid type. Use today, tomorrow or this_week",
      });
    }
     const leadTable = await LeadSetup.find({
          assign_sub_user:subuser._id,
        }).lean();

       if(!leadTable.length){
          return res.status(404).json({
            success: false,
            message: "Lead setup not found",
          });
       }
        const filter: any = {
       createby:subuser._id,
      nextFollowup: {
        $gte: start,
        $lt: end,
      },
    };
        const status = String(req.query.status || "").trim();

     if (status) {
      filter.status = status;
    }

      const allLeads = await Lead.find(filter)
      .select("_id fields nextFollowup status updatedAt lastFollowup").populate("lastFollowup","note createdAt")
      .sort({ nextFollowup: 1 })
      .lean();

    const visibleFields = [
  ...new Set(
    leadTable.flatMap((item: any) => item.showInTable || [])
  ),
];

const formattedLeads = allLeads.map((lead: any) => {
  const fields: Record<string, string> = {};

  visibleFields.forEach((item: string) => {
    fields[item] = lead.fields?.get
      ? lead.fields.get(item) || ""
      : lead.fields?.[item] || "";
  });

  return {
    ...lead,
    fields,
  };
});

    

   return res.status(200).json({
      success: true,
      message: "Follow-ups fetched successfully",
      type,
      dateRange: {
        start,
        end,
      },
      total: formattedLeads.length,
      data: formattedLeads,
    });


  } catch (error) {
            return res.status(500).json({success:false,message:error})  

  }
}





// export const AddFollow= async(req: Request, res: Response)=>{
//     try {
//         const {note,nextFollowupsData,leadId}= req.body;
//          const auth = res.locals.auth;
//         let adminId: string;
//         let createby: string;
//         let createbyModel: "Admin" | "SubUser";


//       if (auth.role === "admin") {
//       adminId = auth.data._id;
//       createby = auth.data._id;
//       createbyModel = "Admin";

//     }
//     else if (auth.role === "subuser") {
//       if (!auth.data.permissions.includes("Create Lead")) {
//         return res.status(401).json({
//           success: false,
//           message: "Access Denied ⚠",
//         });
//       }

//       adminId = auth.data.adminId;
//       createby = auth.data._id;
//       createbyModel = "SubUser";

//     }
//     else {
//       return res.status(401).json({
//         success: false,
//         message: "Access Denied ⚠",
//       });
//     }

//     const myLead = await Lead.findOne({_id:leadId,admin_id:adminId})
//     if(!myLead){
//       return res.status(401).json({success:false,message:"Lead not found"})
//     }
//     const followup = await  FollowUp.create({admin_id:adminId,createby,createbyModel,lead_id:leadId,note:note})
    
    
//     myLead.lastFollowup = followup._id;
//     if(nextFollowupsData){

//         myLead.nextFollowup = nextFollowupsData;
//     }
//     else{
//       myLead.nextFollowup=null   
//     }
//     await myLead.save()
  
//   return res.status(201).json({success:true,message:"Follow up Add",followup })  

//     } catch (error) {
//          return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//     }
// }


// export const getFollowups= async(req: Request, res: Response)=>{
// try {
//     const leadID = req.params.id
//       const auth = res.locals.auth;
//         let adminId: string;
//    if (auth.role === "admin") {
//       adminId = auth.data._id;
     

//     }
//     else if (auth.role === "subuser") {
//       if (!auth.data.permissions.includes("Create Lead")) {
//         return res.status(401).json({
//           success: false,
//           message: "Access Denied ⚠",
//         });
//       }

//       adminId = auth.data.adminId;


//     }
//     else {
//       return res.status(401).json({
//         success: false,
//         message: "Access Denied ⚠",
//       });
//     }
//   const followups = await FollowUp.find({admin_id:adminId,lead_id:leadID}).populate("createby","name")

//    return res.status(200).json({success:true,followups})


// } catch (error) {
//          return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     }); 
// }

// }


// export const deleteFollowup = async(req:Request,res:Response)=>{
//     try {
//         const followupId = req.params.id
         
//        await FollowUp.findByIdAndDelete(followupId);
//        return res.status(200).json({success:true,message:"deleted"})


//     } catch (error) {
//         return res.status(500).json({success:false,message:error})  
//     }
// }

// export const getUpComingFollowups= async(req:Request,res:Response)=>{
//   try {
//      const auth = res.locals.auth;
//      let adminId: string;
 
//      if (auth.role === "admin") {
//       adminId = auth.data._id;
     

//     }
//     else if (auth.role === "subuser") {
//       if (!auth.data.permissions.includes("Create Lead")) {
//         return res.status(401).json({
//           success: false,
//           message: "Access Denied ⚠",
//         });
//       }

//       adminId = auth.data.adminId;


//     }
//     else {
//       return res.status(401).json({
//         success: false,
//         message: "Access Denied ⚠",
//       });
//     }
//     const type = String(req.query.type || "today");
//       const now = new Date();

//     const start = new Date(now);
//     start.setHours(0, 0, 0, 0);

//     const end = new Date(start);
//      if (type === "today") {
//       end.setDate(end.getDate() + 1);
//     } 
//     else if (type === "tomorrow") {
//       start.setDate(start.getDate() + 1);
//       end.setDate(end.getDate() + 1);
//     } 
//     else if (type === "this_week") {
//       const day = start.getDay();

//       // Monday as first day of week
//       const diff = day === 0 ? -6 : 1 - day;

//       start.setDate(start.getDate() + diff);
//       end.setTime(start.getTime());
//       end.setDate(end.getDate() + 7);
//     } 
//     else {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid type. Use today, tomorrow or this_week",
//       });
//     }
//      const leadTable = await LeadSetup.findOne({
//           admin: adminId,
//         }).lean();

//        if(!leadTable){
//           return res.status(404).json({
//             success: false,
//             message: "Lead setup not found",
//           });
//        }
//         const filter: any = {
//       admin_id: adminId,
//       nextFollowup: {
//         $gte: start,
//         $lt: end,
//       },
//     };
//         const status = String(req.query.status || "").trim();

//      if (status) {
//       filter.status = status;
//     }

//       const allLeads = await Lead.find(filter)
//       .select("_id fields nextFollowup status updatedAt lastFollowup").populate("lastFollowup","note createdAt")
//       .sort({ nextFollowup: 1 })
//       .lean();

//     // Format visible fields
//     const visibleFields = leadTable.showInTable || [];

//     const formattedLeads = allLeads.map((lead: any) => {
//       const fields: Record<string, string> = {};

//       visibleFields.forEach((item: string) => {
//         fields[item] = lead.fields?.get
//           ? lead.fields.get(item) || ""
//           : lead.fields?.[item] || "";
//       });

//       return {
//         ...lead,
//         fields,
//       };
//     });

    

//    return res.status(200).json({
//       success: true,
//       message: "Follow-ups fetched successfully",
//       type,
//       dateRange: {
//         start,
//         end,
//       },
//       total: formattedLeads.length,
//       data: formattedLeads,
//     });


//   } catch (error) {
//             return res.status(500).json({success:false,message:error})  

//   }
// }