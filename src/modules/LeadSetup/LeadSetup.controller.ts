
import { Request, Response } from "express";
import LeadSetup from "./LeadSetup.model";
import Admin from "../Admin/admin.model";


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


export const getLeadSetup = async (req: Request, res: Response) => {
  try {
    const adminId = res.locals.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const leadSetupData = await LeadSetup.findOne({
      admin: adminId,
    }).lean();

    if (!leadSetupData) {
      return res.status(404).json({
        success: false,
        message: "Lead setup not found",
      });
    }

    const fields = [...leadSetupData.fields]

    return res.status(200).json({
      success: true,
      message: "Lead setup fetched successfully",
      fields
    });

  } catch (error) {
    console.error("Get Lead Setup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const editFields = async(req: Request, res: Response)=>{
  try {
     const adminId = res.locals.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
     
    const admin = await Admin.findById(adminId)
     if(!admin){
      return res.status(401).json({success:false })
     }

   const preparedFields = req.body;
   const show_in_table = preparedFields.filter((item : any)=>item.showInTable).map((item : any)=>item.label)




      const leadSetups = await LeadSetup.findOne({admin:admin._id});

   if(!leadSetups){
    return res.status(401).json({success:false,message:"Lead Setup Not Found"})
   }
     
          leadSetups.fields=preparedFields;
           leadSetups.showInTable = show_in_table;
          await leadSetups.save()


      return res.status(201).json({
      success: true,
      message: "SetUp Updated",preparedFields,show_in_table
    });

  } catch (error) {
     console.error("Get Lead Setup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}




