import express from "express";
import { getSuperAdminDash, loginSuperAdmin, logoutSuperAdmin, verifyAdmin } from "./superAdmin.Controller";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";


const routes = express.Router();


// routes.post("/login",loginSuperAdmin)
routes.get("/getsuperadmin",verifySuperAdminMid,verifyAdmin)
routes.get("/logout",verifySuperAdminMid,logoutSuperAdmin)
routes.get("/dashboard",verifySuperAdminMid,getSuperAdminDash)
   
export default routes