import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors"
import SuperAdminAuthRoute from "./modules/SuperAdmin/superAdmin.Routes"
import AdminAuthRoute from "./modules/Admin/Admin.Routes"
import LeadSetupRoute from "./modules/LeadSetup/LeadSetup.Routes"
import SubuserRoutes from "./modules/Subuser/Subuser.Routes"
import leadPackageRoutes from "./modules/leadpackages/leadPackage.Routes"
import buyPackageRoutes from "./modules/buysub/buyPackage.Routes"
import leadRoutes from "./modules/Leads/lead.Routes"
import followupRoutes from "./modules/followups/followup.routes"
import allRoutes from "./modules/all/all.routes"




import cookieParser from "cookie-parser";

dotenv.config()  
const app = express();
app.use(cookieParser())
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }))  
app.use(express.json())

app.get("/ping",(req,res)=>{
    return res.send("pong crm")
})   




app.use("/api/v1/all",allRoutes)
app.use("/api/v1/super-admin/auth",SuperAdminAuthRoute)



app.use("/api/v1/admin/auth",AdminAuthRoute)


app.use("/api/v1/admin/leadsetup",LeadSetupRoute)


app.use("/api/v1/leadpackage",leadPackageRoutes)

app.use("/api/v1/buy",buyPackageRoutes)

app.use("/api/v1/leads",leadRoutes)
app.use("/api/v1/followups",followupRoutes)


app.use("/api/v1/subuser/auth",SubuserRoutes)




const PORT :number = Number(process.env.PORT) 


mongoose.connect(process.env.DB_URL!).then(()=>{

    app.listen(PORT,()=>{
        console.log(`http://localhost:${PORT}`)
    });
})