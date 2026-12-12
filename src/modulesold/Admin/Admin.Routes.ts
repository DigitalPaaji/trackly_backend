import express from "express";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";
import { adminLogin, adminLogout, createAdmin, getAllAdmin, getDashboardDataAdmin, getSingleAdmin, UpdateAdmin, verifyAdmin } from "./admin.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";

const routes = express.Router();

routes.post("/create",verifySuperAdminMid,createAdmin);
routes.get("/getall",verifySuperAdminMid,getAllAdmin);

routes.get("/getsingleadmin/:id",verifySuperAdminMid,getSingleAdmin);
routes.put("/updateadmin/:id",verifySuperAdminMid,UpdateAdmin);


routes.post("/login",adminLogin)
routes.get("/getadmin",verifyAdminMid,verifyAdmin)
routes.get("/logout",verifyAdminMid,adminLogout)
routes.get("/get_dashboard",verifyAdminMid,getDashboardDataAdmin)



// 
export default routes