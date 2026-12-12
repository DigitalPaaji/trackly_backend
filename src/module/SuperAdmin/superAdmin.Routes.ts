import express from "express";
import { loginSuperAdmin, logoutSuperAdmin, verifyAdmin } from "./superAdmin.Controller";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";


const routes = express.Router();


// routes.post("/login",loginSuperAdmin)
routes.get("/getsuperadmin",verifySuperAdminMid,verifyAdmin)
routes.get("/logout",verifySuperAdminMid,logoutSuperAdmin)
   
export default routes