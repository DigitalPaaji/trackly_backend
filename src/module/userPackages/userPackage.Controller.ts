import  type { Request, Response } from "express"
import UserPackage from "./userPackages.model"
import User from "../user/user.model"


export const createUserPackage = async(req:Request,res:Response)=>{
    try {
      const superadmin = res.locals.superAdmin 
       const {title,fields,price,des,color}  = req.body

      if(!title.trim() || !fields || !price){
       return res.status(401).json({success:false,message:"Title and field Count required"}) 
       }

      const exixtCount = await UserPackage.countDocuments({superAdminId:superadmin._id})

         
       if(exixtCount >= 3){
        return res.status(401).json({success:false,message:"Max Package Count 3"})
       }
   
        const createpackage =  await UserPackage.create({superAdminId:superadmin._id,price,title,fields,des,color})
        

      return res.status(201).json({success:true,data:createpackage})
         

        
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

export const getALLUserPackage = async(req:Request,res:Response)=>{
    try {
          const superadmin = res.locals.superAdmin 
          
          const packages = await UserPackage.find({superAdminId:superadmin._id}).sort({price:1})
          


           return res.status(200).json({success:true,packages})
    } catch (error) {
         return res.status(500)
    }
}


export const deletePackage = async(req:Request,res:Response)=>{
try {
    const supAdmin = res.locals.superAdmin
    const PackageId = req.params.id;
    const getPackage = await UserPackage.findOneAndDelete({_id:PackageId,superAdminId:supAdmin._id})
if(!getPackage){
    return res.status(400).json({success:false,message:"Package not Found"})
}
   

 return res.status(200).json({success:true,message:"Package Deleted"})
  


    
} catch (error) {
    return res.status(500).json({success:false,message:error})
}
}



export const UpdatePackage =async(req:Request,res:Response)=>{
    try {
         const supAdmin = res.locals.superAdmin
    const PackageId = req.params.id;
      const {title,fields,price,des,color}  = req.body

      if(!title.trim() || !fields || !price){
       return res.status(401).json({success:false,message:"Title and field Count required"}) 
       }
    const getPackage = await UserPackage.findOne({_id:PackageId,superAdminId:supAdmin._id})
     if(!getPackage){return res.status(400).json({success:false,message:"Package not Found"})}

       getPackage.title=title
       getPackage.fields=fields
       getPackage.price=price
       getPackage.des=des
       getPackage.color=color

       await getPackage.save()

    return res.status(200).json({success:true,data:getPackage})


    } catch (error) {
        return res.status(500).json({success:false,message:error }) 
    }
}

export const getPackage = async (req:Request,res:Response)=>{
    try{
       const user = res.locals.user;
       
       const packages = await UserPackage.find({superAdminId:user.sup_admin})

       
        return res.status(200).json({success:true,allpackage:packages})

    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}


export const buyPackage = async(req:Request,res:Response)=>{
    try {
        const user = res.locals.user
         const {packageId,months} = req.body


    const getuser = await User.findById(user._id);

    if(!getuser){
        return res.status(401).json({success:false,message:"User not found"})
    }


    const getpackage = await  UserPackage.findOne({_id:packageId,superAdminId:getuser.sup_admin})

    if(!getpackage){
       return res.status(401).json({success:false,message:"Package not found"})
    }


    const totalprice = Number(months) * getpackage.price

    if(totalprice > getuser.wallet){
        return res.status(401).json({success:false,message:"Insufficient balance"})
    }
  
      

const validDate = new Date(getuser.validity);
     validDate.setMonth(validDate.getMonth() + months);

    getuser.fieldscount=getpackage.fields
    getuser.selectPackage=getpackage._id
    getuser.createbyModel= "UserPackage"
    getuser.fieldscount=getpackage.fields
    getuser.validity=validDate
    getuser.wallet=  Number(getuser.wallet) - Number(totalprice)
     
    await getuser.save()

    return res.status(200).json({success:true,message:"Package Update",user:getuser})


    } catch (error) {
        return res.status(500).json({success:true,message:error})
    }
}

