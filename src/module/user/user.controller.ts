import type { Request, Response } from "express";
import User from "./user.model";
import bcrypt from "bcryptjs"
import { randomInt } from "node:crypto";
import redis from "../../config/redis";
import sendSms from "../../config/sendSms";
import { emailQueue } from "../../queues/email.queue";
import jwt from "jsonwebtoken"
import ExixtUser from "../ExixtUserModel/Exixtusermodel";
import SuperAdmin from "../SuperAdmin/superAdmin.Model";
import LeadSetup, { ILeadField } from "../LeadSetup/LeadSetup.model";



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
    const alreadyExists = await ExixtUser.findOne({email, phone });

    if (alreadyExists) {
      return res.status(409).json({
        success: false,
        message: "An account with this Phone Number already exists.",
      });
    }

    // 7. Generate OTP
    const otp = randomInt(100000, 1000000).toString();

    const cacheKey = `crm-client-verify:${phone}`;

    // 8. Save OTP in Redis for 5 minutes
    await redis.set(cacheKey, otp,"EX",300);

    // 9. Send OTP using Authkey
    const smsResult = await sendSms(phone, otp);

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

const BUSINESS_CATEGORIES = [
  "Retail & Shopping",
  "Restaurant & Food",
  "Healthcare & Medical",
  "Education & Training",
  "Real Estate",
  "Travel & Tourism",
  "Beauty & Wellness",
  "Professional Services",
  "Automobile & Automotive",
  "Manufacturing & Industry",
  "IT & Software",
  "Other",
] as const;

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

  const selectedFields =
    categoryFields[bizcategory] || categoryFields.Other;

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

     let superadmin = await SuperAdmin.findOne({default:true})       
    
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

