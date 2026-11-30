import express from "express";
import { createLeadPackage, DeleteLeadPackage, getAllPackage, getLeadPackage, UpdatePackage } from "./leadPackage.Controller";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";

const routes = express.Router();
// super_admin
routes.post("/create",verifySuperAdminMid,createLeadPackage)
routes.get("/get",verifySuperAdminMid,getLeadPackage)
routes.delete("/delete/:id",verifySuperAdminMid,DeleteLeadPackage)
routes.put("/update/:id",verifySuperAdminMid,UpdatePackage)


// Admin  
routes.get("/allpackage",verifyAdminMid,getAllPackage)



export default routes