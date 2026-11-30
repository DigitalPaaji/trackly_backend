import type { Request, Response } from "express";
import Admin from "./admin.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { emailQueue } from "../../queues/email.queue";
import LeadSetup, { ILeadField } from "../LeadSetup/LeadSetup.model";
import LeadPackage from "../leadpackages/leadPackage.model";



export const createAdmin = async (req: Request, res: Response) => {
  try {
    const {
      name,
      email,
      phone,
      password,
    
      
    } = req.body;

    // Validation
    if (!name || !email || !phone || !password ) {
      return res.status(400).json({
        success: false,
        message: "All required fields are mandatory",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const validDate = new Date();
     validDate.setMonth(validDate.getMonth() + 2);

  

    // Check existing admin
    const existingAdmin = await Admin.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { phone: phone.trim() },
      ],
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email or phone already exists",
      });
    }

    
    const hashedPassword = await bcrypt.hash(password, 12);


       const basePackage = await LeadPackage.findOne({bydefault:true})

const show_in_table=["Full Name","Email","Phone Number"]
   const admin =await Admin.create({
      name,
      email,
      phone,
      password: hashedPassword,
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

  await LeadSetup.create({
    admin:admin._id,
    fields
  })


    return res.status(201).json({
      success: true,
      message: "Admin created successfully",
  
    });

  } catch (error: any) {
    console.error("Create Admin Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllAdmin = async(req:Request,res:Response)=>{
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 25);
    const search = String(req.query.search || "").trim();
    const active = req.query.active;
    const skip = (page - 1) * limit;

    const filter: any = {};

     if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
      }
      if (active === "true") {
      filter.status = true;
    } else if (active === "false") {
      filter.status = false;
    }

    const [admins, total] = await Promise.all([
      Admin.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Admin.countDocuments(filter),
    ]);
  
     return res.status(200).json({
      success: true,
      message: "Admins fetched successfully",
      data: admins,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });

          } catch (error) {
    
     console.error("Get all admins error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export const getSingleAdmin = async(req:Request,res:Response)=>{
try {
  const adminId = req.params.id;
  const adminData = await Admin.findById(adminId);
return res.status(200).json({success:true,adminData})

} catch (error) {
 return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
}
}

export const UpdateAdmin = async(req:Request,res:Response)=>{
  try {
    const adminId = req.params.id;
    const {name,wallet,active} = req.body
   if(!name.trim()){
    return res.status(401).json({success:false,message:"Name is required"})
  }
  
  const admin = await Admin.findById(adminId)
  
  if(!admin){
    return res.status(401).json({success:false,message:"Admin is not Found "})
  }
  
     admin.name= name;
     admin.wallet = wallet;
     admin.active = active;

     await admin.save()
 
    return res.status(200).json({success:true,message:"Admin Updated"})

  } catch (error) {
     return res.status(500).json({
      success: false,
      message: "Internal server error",
    }); 
  }
}


export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check active
    if (!admin.active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Check validity
    if (admin.validity <= new Date()) {
      return res.status(403).json({
        success: false,
        message: "Your account validity has expired",
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Generate token
    const token = jwt.sign(
      {
        id: admin._id.toString(),
        email: admin.email,
        role:"admin"
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "30d",
      }
    );

    // Set cookie
    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        active: admin.active,
        validity: admin.validity,
        whatsapp: admin.whatsapp,
      
        lastLogin: admin.lastLogin,
      },
    });

  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const adminLogout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("admin_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    console.error("Admin Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};




export const verifyAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {

try {
   const admin = res.locals.admin;
   res.status(200).json({
      success: true,
      message: " Admin dashboard",
      data: admin,
    });







} catch (error) {
    res.status(200).json({
    success: true,
    message: "Logout successful",
  }); 
}

}









