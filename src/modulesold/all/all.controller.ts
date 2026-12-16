import { Request, Response } from "express";
import SuperAdmin from "../SuperAdmin/superAdmin.Model";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import Admin from "../Admin/admin.model";
import { SubUser } from "../Subuser/Subuser.model";
import { randomInt } from "node:crypto";
import redis from "../../config/redis";
import sendSms from "../../config/sendSmsWhatsapp";
import LeadPackage from "../leadpackagesForAdmin/leadPackage.model";
import { emailQueue } from "../../queues/email.queue";
import LeadSetup, { ILeadField } from "../LeadSetup/LeadSetup.model";




const generateToken = (adminId: string,role:string,email:string) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: adminId,
      email,
      role
    },
    secret,
    { expiresIn: "7d" }
  );
};


const setAuthCookie = (res: Response, token: string,tokenName:string) => {
  res.cookie(tokenName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
};



export const commonLogin =async(req:Request,res:Response)=>{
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
   const superAdmin= await SuperAdmin.findOne({email:cleanEmail}).select("+password");

   if(superAdmin){
    const matchpassword = await bcrypt.compare(password,superAdmin.password)
    if(matchpassword ){
     const token = generateToken(superAdmin?._id.toString() as string,"SUPER_ADMIN",email)
       setAuthCookie(res,token,"super_admin_token")
       res.status(201).json({
      success: true,
      message: "Super Admin created successfully",
       url:"super-admin"
    });
    }
     


   }


 const admin= await Admin.findOne({email:cleanEmail}).select("+password");
   
   if(admin){
    const matchpassword = await bcrypt.compare(password,admin.password)
 
    if(matchpassword && admin.active && admin.validity >= new Date()){
         admin.lastLogin = new Date();
          await admin.save();
       const token = generateToken(admin?._id.toString() as string,"admin",email)
       setAuthCookie(res,token,"admin_token")
       res.status(201).json({
      success: true,
      message: "Login successfully",
       url:"admin"
    });
    }
     


   }







const subuser= await SubUser.findOne({email:cleanEmail}).select("+password");

   if(subuser){
    const matchpassword = await bcrypt.compare(password,subuser.password)
    if(matchpassword){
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
const token = generateToken(subuser._id.toString(),"subuser",email)
 
setAuthCookie(res,token,"subuser_token")
  res.status(200).json({
      success: true,
      message: "Super Admin created successfully",
       url:"user-admin"
    });
    }
     


   }

   return res.status(401).json({success:false,message:"Invalid email and password"})
} catch (error) {
   res.status(200).json({success:false,message:error})
}
}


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
    const alreadyExists = await Admin.findOne({email, phone });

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

    // 10. Success response
    return res.status(200).json({
      success: true,
      message: "OTP sent successfully.",
    });
  } catch (error) {
  
  }
};



   export const verifyOtpFormAdmin = async (
  req: Request,
  res: Response,

) => {
  try {
    const { name, phone, password, otp ,email } = req.body;
    if (!name || !phone || !password || !otp || !email) {
      return res.status(400).json({
        success: false,
        message: "Name ,Email, password  and Otp are required.",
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

    const alreadyExists = await Admin.findOne({email,phone });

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

    const hashPassword = await bcrypt.hash(password, 10);

const validDate = new Date();
     validDate.setMonth(validDate.getMonth() + 2);
 const basePackage = await LeadPackage.findOne({bydefault:true})

  const show_in_table=["Full Name",]
   const admin =await Admin.create({
      name,
      email,
      phone,
      password: hashPassword,
      validity: validDate,
      subusercreate:basePackage?.subusercreate || 3,
      filedsCreates:basePackage?.fields || 4,
      activeplan:basePackage._id ,
      show_in_table
    });


    await emailQueue.add(  "admin-created",
  {
    name: admin.name,
    email: admin.email,
    phone: admin.phone,
    password: password,
    validity: admin.validity,
  },
  {
    jobId: `admin-welcome-${admin._id}`,
  })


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
//   {
//     label: "Email",
   
//     type: "email",
//     required: true,
//     options: [],
//     placeholder: "Enter Email",
   
//     disabled: false,
//     unique:true,
//     showInTable: true,
   
//   },
//   {
//     label: "Phone Number",
 
//     type: "phone",
//     required: true,
//     options: [],
//     placeholder: "Enter Phone Number",
  
//    disabled: false,
//     unique:false,
//     showInTable: true,
  
//   },
//   {
//     label: "Message",
   
//     type: "textarea",
//     required: false,
//     options: [],
//     placeholder: "Enter Message",
//     disabled: false,
   
//       unique:false,
//     showInTable: false,
   
//   },
];

  await LeadSetup.create({
    admin:admin._id,
    fields
  })


    await redis.del(cacheKey);
    return res.status(201).json({
      success: true,
      message: "Admin Created",
    });
  } catch (error) {
      return res.status(500).json({
      success: false,
      message: error,
    });
  }
};





