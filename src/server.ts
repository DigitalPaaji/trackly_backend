import express from "express";
import dotenv from "dotenv";

import cors from "cors"
import SuperAdminAuthRoute from "./module/SuperAdmin/superAdmin.Routes"
import trackleySuperAdminAuthRoute from "./module/SuperAdmin/trackley.Routes"
import UserAuthRoute from "./module/user/user.routes"
import leadUserRoute from "./module/Leads/lead.user.Routes"
import followupUserRoute from "./module/followups/followup.User.Routes"



import LeadSetupForUserRoutes from "./module/LeadSetup/LeadSetupForUser.routes"
import userPackagUserRoutes from "./module/userPackages/userPackage.User.Routes"
import userPackageSuperAdminRoutes from "./module/userPackages/userPackage.SuperAdmin.Routes"
import userSuperAdminRoutes from "./module/user/user.SuperAdmin.Routes"
import todoSuperAdminRoutes from "./module/Todo/todo.SuperAdmin.Routes"






import userAdminRoutes from "./module/user/user.admin.Routes"
import subUserAdminRoutes from "./module/subUser/subUser.Admin.Routes"
import LeadSetUpAdminRoutes from "./module/LeadSetup/LeadSetUp.admin.Routes"
import leadAdminRoutes from "./module/Leads/lead.Admin.Routes"
import todoAdminRoutes from "./module/Todo/todo.admin.Routes"

import followupAdmnRoutes from "./module/followups/followup.Admin.Routes"

import todoUserRoutes from "./module/Todo/todo.user.Routes"
import todoSubUserRoutes from "./module/Todo/todo.Sub_User.Routes"


import subUserAuthRoutes from "./module/subUser/subUser.Routes"
import leadSetUpSubUserRoutes from "./module/LeadSetup/leadSetUp.SubUser.Routes"
import leadSubUserRoutes from "./module/Leads/lead.SubUser.Routes"
import followupSubUserRoutes from "./module/followups/followup.subUser.Routes"




// import LeadSetupRoute from "./modules/LeadSetup/LeadSetup.Routes"
// import SubuserRoutes from "./modules/Subuser/Subuser.Routes"
// import leadPackageRoutes from "./modules/leadpackages/leadPackage.Routes"
// import buyPackageRoutes from "./modules/buysub/buyPackage.Routes"
// import leadRoutes from "./modules/Leads/lead.Routes"
// import followupRoutes from "./modules/followups/followup.routes"
// import allRoutes from "./modules/all/all.routes"
import TrackleyRoutes from "./module/Trackley/trackley.routes"
import userTrackeyRoutes from "./module/user/user.Trackley.routes"
import todoTrackeyRoutes from "./module/Todo/todo.crm.Routes"





import ExixtUserRoutes from "./module/ExixtUserModel/exixtUser.Routes"




import cookieParser from "cookie-parser";
import { connectDatabases } from "./config/database";

dotenv.config()  
const app = express();
app.use(cookieParser())
app.use(
  cors({
    origin: process.env.FRONTEND_URL
      ?.split(",")
      .map((url) => url.trim()),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json())

app.get("/ping",(req,res)=>{
    return res.send("pong crm")
})   




// app.use("/api/v1/all",allRoutes)

//// super admin 
app.use("/api/v1/super-admin/auth",SuperAdminAuthRoute)
app.use("/api/v1/super-admin/packages",userPackageSuperAdminRoutes)
app.use("/api/v1/super-admin/users",userSuperAdminRoutes)
app.use("/api/v1/super-admin/todo",todoSuperAdminRoutes)





////// admin /////////

app.use("/api/v1/admin/auth",userAdminRoutes)
app.use("/api/v1/admin/subuser",subUserAdminRoutes)
app.use("/api/v1/admin/leadsetup",LeadSetUpAdminRoutes)
app.use("/api/v1/admin/leads",leadAdminRoutes)
app.use("/api/v1/admin/followups",followupAdmnRoutes)

app.use("/api/v1/admin/todo",todoAdminRoutes)



///////////users

app.use("/api/v1/user/auth",UserAuthRoute)
app.use("/api/v1/user/leadsetup",LeadSetupForUserRoutes)
app.use("/api/v1/user/package",userPackagUserRoutes)
app.use("/api/v1/user/leads",leadUserRoute)
app.use("/api/v1/user/followups",followupUserRoute)
app.use("/api/v1/user/todo",todoUserRoutes)





///  / subUser /////

app.use("/api/v1/sub_user/auth",subUserAuthRoutes)
app.use("/api/v1/sub_user/leadsetup",leadSetUpSubUserRoutes)
app.use("/api/v1/sub_user/leads",leadSubUserRoutes)
app.use("/api/v1/sub_user/followups",followupSubUserRoutes)
app.use("/api/v1/sub_user/todo",todoSubUserRoutes)


// app.use("/api/v1/sub_user/todo",followupSubUserRoutes)


// app.use("/api/v1/admin/leadsetup",LeadSetupRoute)


// app.use("/api/v1/leadpackage",leadPackageRoutes)

// app.use("/api/v1/buy",buyPackageRoutes)

// app.use("/api/v1/leads",leadRoutes)
// app.use("/api/v1/followups",followupRoutes)


// app.use("/api/v1/subuser/auth",SubuserRoutes)

///alllll
app.use("/api/v1/all",ExixtUserRoutes)






////// trackely

app.use("/api/v1/trackley/superadmin",trackleySuperAdminAuthRoute)

app.use("/api/v1/trackley/auth",TrackleyRoutes)
app.use("/api/v1/trackley/users",userTrackeyRoutes)
app.use("/api/v1/trackley/todo",todoTrackeyRoutes)




const PORT :number = Number(process.env.PORT) 


const startServer = async (): Promise<void> => {
  try {
    await connectDatabases();

     app.listen(PORT,()=>{
        console.log(`http://localhost:${PORT}`)
    });

   
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};


startServer()
// mongoose.connect(process.env.DB_URL!).then(()=>{

//     app.listen(PORT,()=>{
//         console.log(`http://localhost:${PORT}`)
//     });
// })