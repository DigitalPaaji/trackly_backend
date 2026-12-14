import express from "express";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
import { getAdmin, getAdmin_DashBoard, logoutAdmin } from "./user.controller";
// import { getAllUserForSuperAdmin, makeUserAdmin } from "./user.controller";
// import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";
const routes = express.Router();


// routes.get("/get/user",verifySuperAdminMid,getAllUserForSuperAdmin);

// routes.patch("/make-admin/:id",verifySuperAdminMid,makeUserAdmin);


routes.get("/getadmin",verifyAdminMid,getAdmin);
routes.get("/getadmin_dashboarddata",verifyAdminMid,getAdmin_DashBoard);
routes.get("/logout",verifyAdminMid,logoutAdmin);




export default routes;