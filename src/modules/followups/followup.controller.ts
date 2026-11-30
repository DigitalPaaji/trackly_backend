
import { Request, Response } from "express";
import FollowUp from "./followups.model";
import Lead from "../Leads/Leads.model";



export const AddFollow= async(req: Request, res: Response)=>{
    try {
        const {note,nextFollowupsData,leadId}= req.body;
         const auth = res.locals.auth;
        let adminId: string;
        let createby: string;
        let createbyModel: "Admin" | "SubUser";


      if (auth.role === "admin") {
      adminId = auth.data._id;
      createby = auth.data._id;
      createbyModel = "Admin";

    }
    else if (auth.role === "subuser") {
      if (!auth.data.permissions.includes("Create Lead")) {
        return res.status(401).json({
          success: false,
          message: "Access Denied ⚠",
        });
      }

      adminId = auth.data.admin_id;
      createby = auth.data._id;
      createbyModel = "SubUser";

    }
    else {
      return res.status(401).json({
        success: false,
        message: "Access Denied ⚠",
      });
    }

    const myLead = await Lead.findOne({_id:leadId,admin_id:adminId})
    if(!myLead){
      return res.status(401).json({success:false,message:"Lead not found"})
    }
    const followup = await  FollowUp.create({admin_id:adminId,createby,createbyModel,lead_id:leadId,note:note})
    
    
    myLead.lastFollowup = followup._id;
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


export const getFollowups= async(req: Request, res: Response)=>{
try {
    const leadID = req.params.id
      const auth = res.locals.auth;
        let adminId: string;
   if (auth.role === "admin") {
      adminId = auth.data._id;
     

    }
    else if (auth.role === "subuser") {
      if (!auth.data.permissions.includes("Create Lead")) {
        return res.status(401).json({
          success: false,
          message: "Access Denied ⚠",
        });
      }

      adminId = auth.data.admin_id;


    }
    else {
      return res.status(401).json({
        success: false,
        message: "Access Denied ⚠",
      });
    }
  const followups = await FollowUp.find({admin_id:adminId,lead_id:leadID}).populate("createby","name")

   return res.status(200).json({success:true,followups})


} catch (error) {
         return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
}

}


export const deleteFollowup = async(req:Request,res:Response)=>{
    try {
        const followupId = req.params.id
         
    const followupdelete = await FollowUp.findByIdAndDelete(followupId);
    return res.status(200).json({success:true,message:"deleted"})


    } catch (error) {
        
    }
}