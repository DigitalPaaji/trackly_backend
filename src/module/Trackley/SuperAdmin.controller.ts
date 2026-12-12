import type { Request, Response } from "express"
import User from "../user/user.model"
import LeadSetup, { type ILeadField } from "../LeadSetup/LeadSetup.model";
import { emailQueue } from "../../queues/email.queue";



export const getRegisterUser = async(req:Request,res:Response)=>{
try {
       const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
    const skip = (page - 1) * limit;

    const status = req.query.status as string;

    const filter: any = {};

    // Apply status filter only when provided 
    if (status && status !== "all") {
      filter.status = status;
    }

    const [getUsers, totalUsers] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: getUsers,
      pagination: {
        totalUsers,
        currentPage: page,
        limit,
        totalPages: Math.ceil(totalUsers / limit),
        hasNextPage: page < Math.ceil(totalUsers / limit),
        hasPrevPage: page > 1,
      },
    });



} catch (error) {
    return res.status(500).json({success:false,message:error})
}
}

export const aproveUser = async(req:Request,res:Response)=>{
  try {
    const {adminId,userId} = req.body
    const user = await User.findOne({_id:userId,status:"processing"})
      if(!user){
        return res.status(400).json({success:false,message:"user not found"})
      }
           const validity = new Date();
          validity.setMonth(validity.getMonth() + 2);



      // user.status="accept";
      // user.role="user";
      // user.validity=validity;
      // user.sup_admin=adminId;
      

   


       const fields: ILeadField[] = [
  {
    label: "Full Name",
  
    type: "text",
    required: true,
    options: [],
    placeholder: "Enter Full Name",
 
    disabled: false,
    unique:false,
    showInTable: true,
 
  },
  {
    label: "Email",
   
    type: "email",
    required: true,
    options: [],
    placeholder: "Enter Email",
   
    disabled: false,
    unique:true,
    showInTable: true,
   
  },
  {
    label: "Phone Number",
 
    type: "phone",
    required: true,
    options: [],
    placeholder: "Enter Phone Number",
  
   disabled: false,
    unique:false,
    showInTable: true,
  
  },
  {
    label: "Message",
   
    type: "textarea",
    required: false,
    options: [],
    placeholder: "Enter Message",
    disabled: false,
   
      unique:false,
    showInTable: false,
   
  },
];

// const show_in_table=["Full Name","Email","Phone Number"]


//   await LeadSetup.create({
//     user:user._id,
//     fields,
//     showInTable:show_in_table,
//     title:"First Form"
//   })
//     await user.save()  
console.log({ name: user.name,
      email: user.email,
      phone: user.phone,
      validity: user.validity,})

    await emailQueue.add(  "admin-created",
    {
      name: user.name,
      email: user.email,
      phone: user.phone as string,
      validity: user.validity as string,
    },
    {
      jobId: `admin-welcome-${user._id}`,
    })
  
    return res.status(200).json({success:true,message:"User Approved"})
  } catch (error) {
  
    return res.status(200).json({success:false,message:error})
  }
}

export const setAsSuperAdmin =async(req:Request,res:Response)=>{
  try {
    const userId = req.params.id;
    const userFind = await User.findOne({_id:userId,status:"processing"})
   if(!userFind){
    return res.status(401).json({success:true,message:"User not find"})
   }


     userFind.role = "super_admin";
     userFind.status = "accept";
    await userFind.save()

     return res.status(200).json({success:true,message:"User Update"})

  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}
export const getAllSuperAdmin =async(req:Request,res:Response)=>{
  try {

    const userFind = await User.find({role:"super_admin"}).select("email name")
  

     return res.status(200).json({success:true,message:"User Update",superAdmins:userFind})

  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}





