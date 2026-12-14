import type { Request, Response } from "express";
import Lead from "./Leads.model";
import LeadSetup from "../LeadSetup/LeadSetup.model";



export const CreateControllerUser = async(req:Request,res:Response)=>{
  try {
     const user = res.locals.user
    const {fields,uniqueFields } = req.body;   
  
           
        let createData: any = {};
        
        let createby: string =user._id;
        let createbyModel ="User";




     const leadSetup = await LeadSetup.findOne({user:user._id})
     if(!leadSetup){
      return res.status(401).json({success:false,message:"Lead Setup Id Not Found"})
     }


  if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {

      const duplicateConditions = uniqueFields
        .filter((key: string) => {
          return (
            fields[key] !== undefined &&
            fields[key] !== null &&
            String(fields[key]).trim() !== ""
          );
        })
        .map((key: string) => ({
          [`fields.${key}`]: String(fields[key]).trim(),
        }));

      if (duplicateConditions.length > 0) {

        const existingLead = await Lead.findOne({
         leadSetupId:leadSetup._id,
          $or: duplicateConditions,
        });


        
        if (existingLead) {
          return res.status(409).json({
            success: false,
            message: "Lead already exists with a unique field",
          });
        }
      }
    }


    createData = {
      admin_id: null,
      createby,
      createbyModel,
      fields,
      leadSetupId:leadSetup._id
    };

    const lead = await Lead.create(createData);
   
     leadSetup.leadCount++
     await leadSetup.save()


    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
    });




} catch (error) {
  console.log(error)
    return res.status(500).json({success:false,message:error})
}
}


export const getAllLeadUser = async(req:Request,res:Response) =>{
try {

    const user = res.locals.user;
     // Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 25, 1),
      100
    );
    const skip = (page - 1) * limit;
    const status = String(req.query.status || "").trim();
 



 const leadTable = await LeadSetup.findOne({
    user:user._id
    }).lean();
   if(!leadTable){
      return res.status(404).json({
        success: false,
        message: "Lead setup not found",
      });
   }




 const filter: any = {leadSetupId:leadTable._id};

    if(status){
   filter.status=status
    }
const [allLeads, totalLeads] = await Promise.all([
  Lead.find(filter)
    .select("_id    fields  nextFollowup status  updatedAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean(),

  Lead.countDocuments(filter),
]);

// Only show fields configured in showInTable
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
      message: "Leads fetched successfully",
      data: formattedLeads,
      pagination: {
        total: totalLeads,
        page,
        limit,
        totalPages: Math.ceil(totalLeads / limit),
        hasNextPage: page * limit < totalLeads,
        hasPrevPage: page > 1,
      },
    });





} catch (error : any) {
       return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
}

}



export const getSingleLeadUser = async(req:Request,res:Response)=>{
  try {
     const apitype= req.query.apitype || "view"
     const LeadId = req.params.id;
     const user = res.locals.user;      



      
      let lead ;
      let setUp ;
      if(apitype=="view"){
         lead = await Lead.findById(LeadId).populate("createby","name").lean()
      } 
      else{
      
        lead = await Lead.findById(LeadId).populate("createby","name").lean()
         setUp = await LeadSetup.findOne({user:user._id})
      }
        
       return res.status(200).json({success:true,lead:lead,setUp:setUp})

  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}


export const UpdateLeadUser = async (req:Request,res:Response)=>{
  try {

      const leadId = req.params.id;
      const {fields,uniqueFields ,status}   = req.body;   
      const user = res.locals.user; 
 
      
    


      const mylead = await Lead.findOne({_id:leadId,createby:user._id})
    

      if(!mylead){
       return res.status(401).json({
        success: false,
        message: "Lead not found",
          });}

       if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {
         const duplicateConditions = uniqueFields
        .filter((key: string) => {
          return (
            fields[key] !== undefined &&
            fields[key] !== null &&
            String(fields[key]).trim() !== ""
          );
        })
        .map((key: string) => ({
          [`fields.${key}`]: String(fields[key]).trim(),
        }));

      if (duplicateConditions.length > 0) {

        const existingLead = await Lead.findOne({
          createby:user._id,
          _id: { $ne: mylead._id },
          $or: duplicateConditions,
        });

        if (existingLead) {
          return res.status(409).json({
            success: false,
            message: "Lead already exists with a unique field",
          });
        }
      }
    }

   mylead.fields=fields
   mylead.status=status

     await mylead.save()

    return res.status(201).json({
      success: true,
      lead:mylead,
      message: "Lead created successfully",
    });


  } catch (error) {
  return res.status(500).json({success:false,message:error})
  }
}


export const CreateControllerAdmin = async(req:Request,res:Response)=>{
  try {
     const user = res.locals.user
     const LeadId = req.params.id
    const {fields,uniqueFields } = req.body;   
  
           
        let createData: any = {};
        
        let createby: string =user._id;
        let createbyModel ="User";




     const leadSetup = await LeadSetup.findOne({_id:LeadId,user:user._id})
     if(!leadSetup){
      return res.status(401).json({success:false,message:"Lead Setup Id Not Found"})
     }


  if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {

      const duplicateConditions = uniqueFields
        .filter((key: string) => {
          return (
            fields[key] !== undefined &&
            fields[key] !== null &&
            String(fields[key]).trim() !== ""
          );
        })
        .map((key: string) => ({
          [`fields.${key}`]: String(fields[key]).trim(),
        }));

      if (duplicateConditions.length > 0) {

        const existingLead = await Lead.findOne({
         leadSetupId:leadSetup._id,
          $or: duplicateConditions,
        });


        
        if (existingLead) {
          return res.status(409).json({
            success: false,
            message: "Lead already exists with a unique field",
          });
        }
      }
    }


    createData = {
      admin_id: null,
      createby,
      createbyModel,
      fields,
      User_Id:createby,
      leadSetupId:leadSetup._id
    };

    const lead = await Lead.create(createData);
   
     leadSetup.leadCount++
     await leadSetup.save()


    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
    });




} catch (error) {
  console.log(error)
    return res.status(500).json({success:false,message:error})
}
}




export const getAllAdmin = async(req:Request,res:Response) =>{
try {
  const LeadId = req.params.id
    const user = res.locals.user;
     // Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 25, 1),
      100
    );
    const skip = (page - 1) * limit;
    const status = String(req.query.status || "").trim();





 const leadTable = await LeadSetup.findOne({ _id:LeadId,
      user: user._id
    }).lean();

  
   if(!leadTable){
      return res.status(404).json({
        success: false,
        message: "Lead setup not found",
      });
   }




 const filter: any = {

      leadSetupId:leadTable._id
    };

    if(status){
   filter.status=status
    }
const [allLeads, totalLeads] = await Promise.all([
     Lead.find(filter)
    .select("_id    fields  nextFollowup status  updatedAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean(),

  Lead.countDocuments(filter),
]);

// Only show fields configured in showInTable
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
      message: "Leads fetched successfully",
      data: formattedLeads,
      pagination: {
        total: totalLeads,
        page,
        limit,
        totalPages: Math.ceil(totalLeads / limit),
        hasNextPage: page * limit < totalLeads,
        hasPrevPage: page > 1,
      },
    });





} catch (error : any) {
       return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
}

}



export const getSingleLeadAdmin = async(req:Request,res:Response)=>{
  try {
     const apitype= req.query.apitype || "view"
     const LeadId = req.params.id;
     const user = res.locals.user;      
      


      
      let lead ;
      let setUp ;
      if(apitype=="view"){
         lead = await Lead.findById(LeadId).populate("createby","name").lean()
      } 
      else{
      
        lead = await Lead.findById(LeadId).populate("createby","name").lean()
         setUp = await LeadSetup.findOne({_id:lead.leadSetupId,user:user._id})
      }
        
       return res.status(200).json({success:true,lead:lead,setUp:setUp})

  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}


export const UpdateLeadAdmin = async (req:Request,res:Response)=>{
  try {

      const leadId = req.params.id;
      const {fields,uniqueFields ,status}   = req.body;   
      const user = res.locals.user; 
 
      
    


      const mylead = await Lead.findOne({_id:leadId,User_Id:user._id})
    

      if(!mylead){
       return res.status(401).json({
        success: false,
        message: "Lead not found",
          });}

       if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {
         const duplicateConditions = uniqueFields
        .filter((key: string) => {
          return (
            fields[key] !== undefined &&
            fields[key] !== null &&
            String(fields[key]).trim() !== ""
          );
        })
        .map((key: string) => ({
          [`fields.${key}`]: String(fields[key]).trim(),
        }));

      if (duplicateConditions.length > 0) {

        const existingLead = await Lead.findOne({
          createby:user._id,
          _id: { $ne: mylead._id },
          $or: duplicateConditions,
        });

        if (existingLead) {
          return res.status(409).json({
            success: false,
            message: "Lead already exists with a unique field",
          });
        }
      }
    }

   mylead.fields=fields
   mylead.status=status

     await mylead.save()

    return res.status(201).json({
      success: true,
      lead:mylead,
      message: "Lead created successfully",
    });


  } catch (error) {
  return res.status(500).json({success:false,message:error})
  }
}







export const CreateControllerSub_User = async(req:Request,res:Response)=>{
  try {
     const subuser = res.locals.subuser
    const {fields,uniqueFields,leadSetupId } = req.body;   
  
           
        let createData: any = {};
        
        let createby: string =subuser._id;
        let createbyModel ="SubUser";




     const leadSetup = await LeadSetup.findOne({_id:leadSetupId,assign_sub_user:subuser._id})
     if(!leadSetup){
      return res.status(401).json({success:false,message:"Lead Setup Id Not Found"})
     }


  if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {

      const duplicateConditions = uniqueFields
        .filter((key: string) => {
          return (
            fields[key] !== undefined &&
            fields[key] !== null &&
            String(fields[key]).trim() !== ""
          );
        })
        .map((key: string) => ({
          [`fields.${key}`]: String(fields[key]).trim(),
        }));

      if (duplicateConditions.length > 0) {

        const existingLead = await Lead.findOne({
         leadSetupId:leadSetup._id,
          $or: duplicateConditions,
        });


        
        if (existingLead) {
          return res.status(409).json({
            success: false,
            message: "Lead already exists with a unique field",
          });
        }
      }
    }


    createData = {
      admin_id: null,
      createby,
      createbyModel,
      fields,
      leadSetupId:leadSetup._id,
      User_Id:subuser.admin
    };

    const lead = await Lead.create(createData);
   
     leadSetup.leadCount++
     await leadSetup.save()


    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
    });




} catch (error) {
  console.log(error)
    return res.status(500).json({success:false,message:error})
}
}

export const getAllLeadSub_User = async(req:Request,res:Response) =>{
try {

        const subuser = res.locals.subuser
        const setUpId= req.params.id

     // Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 25, 1),
      100
    );
    const skip = (page - 1) * limit;
    const status = String(req.query.status || "").trim();
 



 const leadTable = await LeadSetup.findOne({
    _id:setUpId,assign_sub_user:subuser._id,
    }).lean();
   if(!leadTable){
      return res.status(404).json({
        success: false,
        message: "Lead setup not found",
      });
   }




 const filter: any = {leadSetupId:leadTable._id};

    if(status){
   filter.status=status
    }


    
const [allLeads, totalLeads] = await Promise.all([
  Lead.find(filter)
    .select("_id    fields  nextFollowup status  updatedAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean(),

  Lead.countDocuments(filter),
]);

// Only show fields configured in showInTable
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
      message: "Leads fetched successfully",
      data: formattedLeads,
      pagination: {
        total: totalLeads,
        page,
        limit,
        totalPages: Math.ceil(totalLeads / limit),
        hasNextPage: page * limit < totalLeads,
        hasPrevPage: page > 1,
      },
    });





} catch (error : any) {
       return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
}

}


export const getSingleLeadSub_User= async(req:Request,res:Response)=>{
  try {
     const apitype= req.query.apitype || "view"
     const LeadId = req.params.id;
     const subuser = res.locals.subuser;      

      
      let lead ;
      let setUp ;
      if(apitype=="view"){
         lead = await Lead.findById(LeadId).populate("createby","name").lean()
      } 
      else{
      
        lead = await Lead.findById(LeadId).populate("createby","name").lean()
         setUp = await LeadSetup.findOne({_id:lead.leadSetupId,assign_sub_user:subuser._id})
      }
        
       return res.status(200).json({success:true,lead:lead,setUp:setUp})

  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}



export const UpdateLeadSub_user = async (req:Request,res:Response)=>{
  try {

      const leadId = req.params.id;
      const {fields,uniqueFields ,status}   = req.body;   
      const subuser = res.locals.subuser; 
 
      
    


      const mylead = await Lead.findOne({_id:leadId,createby:subuser._id})
    

      if(!mylead){
       return res.status(401).json({
        success: false,
        message: "Lead not found",
          });}

       if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {
         const duplicateConditions = uniqueFields
        .filter((key: string) => {
          return (
            fields[key] !== undefined &&
            fields[key] !== null &&
            String(fields[key]).trim() !== ""
          );
        })
        .map((key: string) => ({
          [`fields.${key}`]: String(fields[key]).trim(),
        }));

      if (duplicateConditions.length > 0) {

        const existingLead = await Lead.findOne({
          createby:subuser._id,
          _id: { $ne: mylead._id },
          $or: duplicateConditions,
        });

        if (existingLead) {
          return res.status(409).json({
            success: false,
            message: "Lead already exists with a unique field",
          });
        }
      }
    }

   mylead.fields=fields
   mylead.status=status

     await mylead.save()

    return res.status(201).json({
      success: true,
      lead:mylead,
      message: "Lead created successfully",
    });


  } catch (error) {
  return res.status(500).json({success:false,message:error})
  }
}





// export const getLeadSetupbyLead = async(req:Request,res:Response)=>{
//   try {
//         const auth = res.locals.auth;
//           const LeadId = req.params.id
//           const lead = await Lead.findById(LeadId);
//           // if(!lead){
//           //   return res.status(401).status({success:false,message:Lead not Found})
//           // }
            


//               let setup
//      if(auth.role=="admin"){
//            setup = await LeadSetup.findOne({_id:LeadSetupId,admin:auth.data._id})

//     }else if(auth.role=="subuser"){
//         if(!auth.data.permissions.includes("Create Lead")){
//           return res.status(401).json({success:false,message:"Access Denied ⚠"})
//         }
//       setup = await LeadSetup.findOne({_id:LeadSetupId,admin:auth.data.adminId})
//      }  
        
// return res.status(201).json({success:true,setup})


// } catch (error) {
//     return res.status(500).json({success:false,message:error})
// }
// }

// export const getLeadSetup = async(req:Request,res:Response)=>{
//   try {
//         const auth = res.locals.auth;
//           const LeadSetupId = req.params.id
//               let setup
//      if(auth.role=="admin"){
//            setup = await LeadSetup.findOne({_id:LeadSetupId,admin:auth.data._id})

//     }else if(auth.role=="subuser"){
//         if(!auth.data.permissions.includes("Create Lead")){
//           return res.status(401).json({success:false,message:"Access Denied ⚠"})
//         }
//       setup = await LeadSetup.findOne({_id:LeadSetupId,admin:auth.data.adminId})
//      }  
        
// return res.status(201).json({success:true,setup})


// } catch (error) {
//     return res.status(500).json({success:false,message:error})
// }
// }


// export const getSingleLead = async(req:Request,res:Response)=>{
//   try {
//      const apitype= req.query.apitype || "view"
//      const LeadId = req.params.id;
//      const auth = res.locals.auth;      


//    if (auth.role === "subuser" && !auth.data.permissions.includes("View Lead")) {
//         return res.status(401).json({
//           success: false,
//           message: "Access Denied ⚠",
//         }); 
      
//       }

      
//       let lead ;
//       let setUp ;
//       if(apitype=="view"){
//          lead = await Lead.findById(LeadId).populate("createby","name").lean()
//       } 
//       else{
//          if (auth.role === "subuser") {
//         return res.status(401).json({
//           success: false,
//           message: "Access Denied ⚠",
//         }); 
      
//       }
//         lead = await Lead.findById(LeadId).populate("createby","name").lean()
//          setUp = await LeadSetup.findById(lead.leadSetupId)
//       }
        
//        return res.status(200).json({success:true,lead:{...lead,role:auth.role},setUp:setUp})

//   } catch (error) {
//     return res.status(500).json({success:false,message:error})
//   }
// }


// export const UpdateLead = async (req:Request,res:Response)=>{
//   try {

//       const leadId = req.params.id;
//       const {fields,uniqueFields ,status}   = req.body;   
//       const auth = res.locals.auth; 
 
//       let adminId: string;
    
//       if (auth.role === "admin") {
//       adminId = auth.data._id;
    

//       }else if (auth.role === "subuser") {
//       if (!auth.data.permissions.includes("Create Lead")) {
//         return res.status(401).json({
//           success: false,
//           message: "Access Denied ⚠",
//         });
//       }

//      adminId = auth.data.admin_id;
   

//       }
//       else {
//       return res.status(401).json({
//         success: false,
//         message: "Access Denied ⚠",
//       });
//       }


//       const mylead = await Lead.findById(leadId)
    

//       if(!mylead){
//        return res.status(401).json({
//         success: false,
//         message: "Lead not found",
//           });}

//        if (Array.isArray(uniqueFields) && uniqueFields.length > 0) {
//          const duplicateConditions = uniqueFields
//         .filter((key: string) => {
//           return (
//             fields[key] !== undefined &&
//             fields[key] !== null &&
//             String(fields[key]).trim() !== ""
//           );
//         })
//         .map((key: string) => ({
//           [`fields.${key}`]: String(fields[key]).trim(),
//         }));

//       if (duplicateConditions.length > 0) {

//         const existingLead = await Lead.findOne({
//           admin_id: adminId,
//           _id: { $ne: mylead._id },
//           $or: duplicateConditions,
//         });

//         if (existingLead) {
//           return res.status(409).json({
//             success: false,
//             message: "Lead already exists with a unique field",
//           });
//         }
//       }
//     }

//    mylead.fields=fields
//    mylead.status=status

//      await mylead.save()

//     return res.status(201).json({
//       success: true,
//       lead:mylead,
//       message: "Lead created successfully",
//     });


//   } catch (error) {
//   return res.status(500).json({success:false,message:error})
//   }
// }







