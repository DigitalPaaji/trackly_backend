import type { Request, Response } from "express";
import Admin from "../Admin/admin.model";
import LeadPackage from "../leadpackagesForAdmin/leadPackage.model";
import BuyPack from "./buyPackage.model";


export const rechagePlane = async(req: Request, res: Response)=>{
try {
   const admin = res.locals.admin;
  const {package_id,months,amount} = req.body;
   
  console.log(package_id,months,amount)
        if(!package_id || !months || !amount ){
            return res.status(401).json({success:false,message:"required all felds"})
        }
  
  const getadmin  = await Admin.findById(admin._id)
  if(!getadmin){return res.status(401).json({success:false,message:"Admin not found"})}
  
  if(amount > getadmin.wallet){
      return res.status(401).json({success:false,message:"Insufficient balance"})
    }
    
    const getpackage = await LeadPackage.findById(package_id)
    if(!getpackage){
        return res.status(401).json({success:false,message:"Package not found"})
    };

    let validDate = new Date();

if( getadmin.activeplan==getpackage._id){
   validDate=  new Date(getadmin.validity && new Date(getadmin.validity) > new Date()
    ? getadmin.validity
    : new Date()
)
}

  validDate.setMonth(validDate.getMonth() + months);


   getadmin.subusercreate= getpackage.subusercreate
   getadmin.filedsCreates= getpackage.fields
   getadmin.validity= validDate
   getadmin.activeplan= getpackage._id
   getadmin.wallet= Number(getadmin.wallet) - Number(amount)
   

    await getadmin.save()


     

await  BuyPack.create({package_id,admin_id:getadmin._id,amount:Number(amount),months:Number(months)})

return res.status(201).json({success:true,message:"Package update",getadmin})

} catch (error) {
  res.status(500).json({success:false,message:error})
}
}


