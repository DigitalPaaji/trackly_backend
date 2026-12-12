import express from "express";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
import { getAdmin } from "./user.controller";
// import { getAllUserForSuperAdmin, makeUserAdmin } from "./user.controller";
// import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";
const routes = express.Router();


// routes.get("/get/user",verifySuperAdminMid,getAllUserForSuperAdmin);

// routes.patch("/make-admin/:id",verifySuperAdminMid,makeUserAdmin);


routes.get("/getadmin",verifyAdminMid,getAdmin);




export default routes;