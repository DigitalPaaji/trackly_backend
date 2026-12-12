import express from "express";
import { verifySuperAdmin } from "../../middlewere/SuperAdminMid";
import { createPackage, deletePackage, getAllPackages,updatePackage } from "./leadPackage.user.controller";



const routes = express.Router();
  


routes.post("/create",verifySuperAdmin,createPackage)
routes.get("/get",verifySuperAdmin,getAllPackages)
routes.put("/update/:id",verifySuperAdmin,updatePackage)
routes.delete("/delete/:id",verifySuperAdmin,deletePackage)


export default routes
