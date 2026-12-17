import type { Request, Response } from "express"
import TaskModel from "./todo.Model"




export const createTodoTaskByCrm = async(req:Request,res:Response)=>{
try {
    const {title,description,status,priority,startDate,dueDate} = req.body
    if(!title.trim()){
    return res.status(401).json({success:false,message:"Title is required"})
    }
    const crmAdmin = res.locals.admin
    const createdBy = crmAdmin._id;
    const createPath = "employee";
    
    const task =  await TaskModel.create({
        title,description,status,priority,startDate,dueDate,createdBy,createPath
    }) 
     
    return res.status(201).json({success:true,message:"Task Add",task})
} catch (error) {
    res.status(500).json({success:false,message:error})
}
}


export const getTodoTaskByCrm = async(req:Request,res:Response)=>{
try{
    const crmAdmin = res.locals.admin
    const status= req.query.status || "";
    const priority= req.query.priority || "";
    
    const filter:any={
     createdBy:crmAdmin._id,
     createPath:"employee",
    }

    if(status){
        filter.status=status
    }
    if(priority){
        filter.priority=priority
    }


    const tasks = await TaskModel.find(filter).lean();
     
    return res.status(200).json({success:true,tasks})
}
catch(error){
return res.status(500).json({success:true,message:error})
}
}


export const updateTaskByCrm = async(req:Request,res:Response)=>{
    try {
        const {title,status,startDate,priority,isCompleted,dueDate,description}= req.body
        const crmAdmin = res.locals.admin
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOne({_id:taskId,createdBy:crmAdmin._id,createPath:"employee"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
   
     getTask.title = title ? title : getTask.title 
     getTask.status = status ? status : getTask.status 
     getTask.startDate = startDate ? startDate : getTask.startDate 
     getTask.priority = priority ? priority : getTask.priority 
     getTask.isCompleted = isCompleted ? isCompleted : getTask.isCompleted 
     getTask.dueDate = dueDate ? dueDate : getTask.dueDate 
     getTask.description = description ? description : getTask.description 

    await getTask.save();

return res.status(200).json({success:true,message:"Task Updated"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}



export const deleteTaskByCrm = async(req:Request,res:Response)=>{
    try {
        const crmAdmin = res.locals.admin
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOneAndDelete({_id:taskId,createdBy:crmAdmin._id,createPath:"employee"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
        return res.status(200).json({success:true,message:"Task Deleted"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}





export const createTodoTaskByAdmin = async(req:Request,res:Response)=>{
try {
    const {title,description,status,priority,startDate,dueDate} = req.body
    if(!title.trim()){
    return res.status(401).json({success:false,message:"Title is required"})
    }
    const user = res.locals.user
    const createdBy = user._id;
    const createPath = "User";
    
    const task =  await TaskModel.create({
        title,description,status,priority,startDate,dueDate,createdBy,createPath
    }) 
     
    return res.status(201).json({success:true,message:"Task Add",task})
} catch (error) {
    res.status(500).json({success:false,message:error})
}
}




export const getTodoTaskByAdmin = async(req:Request,res:Response)=>{
try{
    const user = res.locals.user
    const status= req.query.status || "";
    const priority= req.query.priority || "";
    
    const filter:any={
     createdBy:user._id,
     createPath:"User",
    }

    if(status){
        filter.status=status
    }
    if(priority){
        filter.priority=priority
    }


    const tasks = await TaskModel.find(filter).lean();
     
    return res.status(200).json({success:true,tasks})
}
catch(error){
return res.status(500).json({success:true,message:error})
}
}


export const updateTaskByAdmin = async(req:Request,res:Response)=>{
    try {
        const {title,status,startDate,priority,isCompleted,dueDate,description}= req.body
        const user = res.locals.user
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOne({_id:taskId,createdBy:user._id,createPath:"User"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
   
     getTask.title = title ? title : getTask.title 
     getTask.status = status ? status : getTask.status 
     getTask.startDate = startDate ? startDate : getTask.startDate 
     getTask.priority = priority ? priority : getTask.priority 
     getTask.isCompleted = isCompleted ? isCompleted : getTask.isCompleted 
     getTask.dueDate = dueDate ? dueDate : getTask.dueDate 
     getTask.description = description ? description : getTask.description 

    await getTask.save();

return res.status(200).json({success:true,message:"Task Updated"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}



export const deleteTaskByAdmin = async(req:Request,res:Response)=>{
    try {
        const user = res.locals.user
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOneAndDelete({_id:taskId,createdBy:user._id,createPath:"User"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
        return res.status(200).json({success:true,message:"Task Deleted"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}





export const createTodoTaskBySuper_Admin = async(req:Request,res:Response)=>{
try {
    const {title,description,status,priority,startDate,dueDate} = req.body
    if(!title.trim()){
    return res.status(401).json({success:false,message:"Title is required"})
    }
    const superAdmin = res.locals.superAdmin
    const createdBy = superAdmin._id;
    const createPath = "SuperAdmin";
    
    const task =  await TaskModel.create({
        title,description,status,priority,startDate,dueDate,createdBy,createPath
    }) 
     
    return res.status(201).json({success:true,message:"Task Add",task})
} catch (error) {
    res.status(500).json({success:false,message:error})
}
}




export const getTodoTaskBySuperAdmin = async(req:Request,res:Response)=>{
try{
    const SuperAdmin = res.locals.superAdmin
    const status= req.query.status || "";
    const priority= req.query.priority || "";
    
    const filter:any={
     createdBy:SuperAdmin._id,
     createPath:"SuperAdmin",
    }

    if(status){
        filter.status=status
    }
    if(priority){
        filter.priority=priority
    }


    const tasks = await TaskModel.find(filter).lean();
     
    return res.status(200).json({success:true,tasks})
}
catch(error){
return res.status(500).json({success:true,message:error})
}
}


export const updateTaskBySuperAdminAdmin = async(req:Request,res:Response)=>{
    try {
        const {title,status,startDate,priority,isCompleted,dueDate,description}= req.body
        const SuperAdmin = res.locals.superAdmin
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOne({_id:taskId,createdBy:SuperAdmin._id,createPath:"SuperAdmin"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
   
     getTask.title = title ? title : getTask.title 
     getTask.status = status ? status : getTask.status 
     getTask.startDate = startDate ? startDate : getTask.startDate 
     getTask.priority = priority ? priority : getTask.priority 
     getTask.isCompleted = isCompleted ? isCompleted : getTask.isCompleted 
     getTask.dueDate = dueDate ? dueDate : getTask.dueDate 
     getTask.description = description ? description : getTask.description 

    await getTask.save();

return res.status(200).json({success:true,message:"Task Updated"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}



export const deleteTaskBySuperAdminAdmin = async(req:Request,res:Response)=>{
    try {
        const SuperAdmin = res.locals.superAdmin
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOneAndDelete({_id:taskId,createdBy:SuperAdmin._id,createPath:"SuperAdmin"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
        return res.status(200).json({success:true,message:"Task Deleted"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}









export const createTodoTaskBySubUSer = async(req:Request,res:Response)=>{
try {
    const {title,description,status,priority,startDate,dueDate} = req.body
    if(!title.trim()){
    return res.status(401).json({success:false,message:"Title is required"})
    }
    const subuser = res.locals.subuser
    const createdBy = subuser._id;
    const createPath = "SubUser";
    
    const task =  await TaskModel.create({
        title,description,status,priority,startDate,dueDate,createdBy,createPath
    }) 
     
    return res.status(201).json({success:true,message:"Task Add",task})
} catch (error) {
    res.status(500).json({success:false,message:error})
}
}




export const getTodoTaskBySubUser = async(req:Request,res:Response)=>{
try{
    const SubUser = res.locals.subuser
    const status= req.query.status || "";
    const priority= req.query.priority || "";
    
    const filter:any={
     createdBy:SubUser._id,
     createPath:"SubUser",
    }

    if(status){
        filter.status=status
    }
    if(priority){
        filter.priority=priority
    }


    const tasks = await TaskModel.find(filter).lean();
     
    return res.status(200).json({success:true,tasks})
}
catch(error){
return res.status(500).json({success:true,message:error})
}
}


export const updateTaskBySubUser = async(req:Request,res:Response)=>{
    try {
        const {title,status,startDate,priority,isCompleted,dueDate,description}= req.body
        const Subuser = res.locals.subuser
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOne({_id:taskId,createdBy:Subuser._id,createPath:"SubUser"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
   
     getTask.title = title ? title : getTask.title 
     getTask.status = status ? status : getTask.status 
     getTask.startDate = startDate ? startDate : getTask.startDate 
     getTask.priority = priority ? priority : getTask.priority 
     getTask.isCompleted = isCompleted ? isCompleted : getTask.isCompleted 
     getTask.dueDate = dueDate ? dueDate : getTask.dueDate 
     getTask.description = description ? description : getTask.description 

    await getTask.save();

return res.status(200).json({success:true,message:"Task Updated"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}



export const deleteTaskBySubuser = async(req:Request,res:Response)=>{
    try {
        const Subuser = res.locals.subuser
        const taskId = req.params.id;
          
        const getTask = await TaskModel.findOneAndDelete({_id:taskId,createdBy:Subuser._id,createPath:"SubUser"})
       if(!getTask){
        return res.status(401).json({success:false,message:"Task not Found"})
       } 
        return res.status(200).json({success:true,message:"Task Deleted"})
    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}




