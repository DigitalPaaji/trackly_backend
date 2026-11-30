import { Request, Response } from "express";
import LeadPackage from "./leadPackage.model";



export const createLeadPackage = async(req:Request,res:Response)=>{
    try {
        const {title,fields,price,description,active,bydefault,subusercreate} = req.body
         

        if(!title.trim() ){
           return res.status(401).json({success:false,messsage:"title is required "})
        }

        if(fields < 4){
     return res.status(401).json({success:false,message:"fields more then 4"})
    }
        if(subusercreate < 3){
     return res.status(401).json({success:false,message:"subuser create more then 3"})
    }
    if(price <0 ){
            return res.status(401).json({success:false,message:"fields never be negative"})
            
        }  
        
        const titleExists = await  LeadPackage.exists({title:title.toLowerCase().trim()})
        
        if(titleExists){return res.status(401).json({success:false,message:"title Allready exist"})}
           




   
            if(bydefault===true){
                  await LeadPackage.updateMany(
        {},
        { $set: { bydefault: false } }
      );
            }


   const newPackage = await LeadPackage.create({title:title.toLowerCase().trim(),fields,price,description,active,bydefault: bydefault ?? false,subusercreate})

    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      package: newPackage,
       });


    } catch (error) {
         return res.status(500).json({success:false,message:error})
        }
    }
    export const getLeadPackage= async(req:Request,res:Response)=>{
        try {
           const allPackage =   await LeadPackage.find();
       
  return res.status(200).json({success:true,package:allPackage})

        } catch (error) {
        return res.status(500).json({success:false,message:error})
        
    }
}

export const DeleteLeadPackage = async(req:Request,res:Response)=>{
    try {
        const packageId = req.params.id;
        
        const getPackage = await LeadPackage.findByIdAndDelete(packageId);
         
        if(!getPackage){return res.status(401).json({success:false,message:"Package not Found"})}
        
        

        return res.status(200).json({success:true,message:"Package Removed"})
        
  
        
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

//    if (bydefault === true) {
//       await Package.updateMany(
//         { _id: { $ne: id } },
//         { $set: { bydefault: false } }
//       );
//     }



export const UpdatePackage= async(req:Request,res:Response)=>{
    try {      const packageId = req.params.id;
        
        const getPackage = await LeadPackage.findById(packageId);
         if(!getPackage){return res.status(401).json({success:false,message:"Package not Found"})}
         const {title,fields,price,description,active,bydefault,subusercreate} = req.body
         

         if(!title.trim() ){
           return res.status(401).json({success:false,messsage:"title is required "})
        }

        if(fields < 4){
        return res.status(401).json({success:false,message:"fields more then 4"})
    }
        if(subusercreate < 3){
        return res.status(401).json({success:false,message:"subuser create more then 3"})
    }
       if(price <0 ){
            return res.status(401).json({success:false,message:"fields never be negative"})
            
        }  
       if(getPackage.title !==title){
       const titleExists = await  LeadPackage.exists({title:title.toLowerCase().trim()})
        
        if(titleExists){return res.status(401).json({success:false,message:"title Allready exist"})}
        getPackage.title = title
       } 
       

getPackage.fields = fields
getPackage.price = price
getPackage.subusercreate = subusercreate
getPackage.description = description
getPackage.active = active==true ? true : false

   if (bydefault === true && getPackage.bydefault ===false ) {
      await LeadPackage.updateMany(
         {},
        { $set: { bydefault: false } }
      );

getPackage.bydefault=true
    }

await getPackage.save()

return res.status(200).json({success:true})

    } catch (error) {
      return res.status(500).json({success:false,message:error})  
    }
}






export const getAllPackage = async(req:Request,res:Response)=>{
try {
    //  const adminId = res.locals.admin?._id;

 const allPackage = await LeadPackage.find({active:true})

return res.status(200).json({success:true,allPackage})
} catch (error) {
     return res.status(500).json({success:false,message:error})  
}
}


