import type { Request, Response } from "express";
import Sub_user from "./subuser.model";
import User from "../user/user.model";
import ExixtUser from "../ExixtUserModel/Exixtusermodel";
import bcrypt from "bcryptjs"



export const GetMySubUser = async(req:Request,res:Response)=>{
    try {
     const user = res.locals.user;
     const subUser= await Sub_user.find({admin:user._id})
     
     return res.status(200).json({success:true,subUser})
        
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

export const createUser = async(req:Request,res:Response)=>{
try {
   const admin = res.locals.user;
  const {name,email,phone,password} = req.body;

        if (!name.trim() || !email.trim() ||  !password.trim()  ){
            return res.status(401).json({success:false,message:"Name,email and password is req"});
        }
        const getAdmin = await User.findOne({_id:admin._id,role:"admin"});
            
         const AllReadyCount = await Sub_user.countDocuments({admin:admin._id});
         
         if(AllReadyCount >= getAdmin.formCount){
            return res.status(401).json({success:false,message:`User limit only ${getAdmin.formCount}`})
         }
              
          const AllreadyExixts = await ExixtUser.exists({email:email.trim(),phone:phone})
        if(AllreadyExixts){return res.status(401).json({success:false,message:"Email and Phone Allready exist"})}

      const hashpass = await bcrypt.hash(password,10)

     const subUser = await Sub_user.create({name,email,phone,password:hashpass,admin:getAdmin._id,sup_admin:getAdmin.sup_admin})
       await ExixtUser.create({email,phone,role:"sub_user"})
    



  return res.status(201).json({success:true,message:"Sub user Create",data:subUser})


    
} catch (error) {
 return res.status(500).json({success:false,message:error})
}
}


export const DeleteSubUser = async(req:Request,res:Response)=>{
try {
   const admin = res.locals.user;
   const subUserId = req.params.id

   const getSubUser = await  Sub_user.findById(subUserId);
       
   if(!getSubUser){
    return res.status(401).json({success:false,message:"Sub User Not Found"})
   }
   
   const deletExixt = await ExixtUser.findOneAndDelete({email:getSubUser.email,phone:getSubUser.phone,role:"sub_user"})


if(!deletExixt){
    return res.status(401).json({success:false,message:"Sub User Not Found"})
   }
 await getSubUser.deleteOne()


 return res.status(200).json({success:true,message:"Sub User deleted"})






  return res.status(201).json({success:true,message:"Sub user Create"})


    
} catch (error) {
 return res.status(500).json({success:false,message:error})
}
}



export const getSubUser = async(req:Request,res:Response)=>{
  try {
const subuser = res.locals.subuser;


return res.status(200).json({success:true,subuser})


    
  } catch (error) {
    return res.status(500).json({success:false,message:error})
  }
}