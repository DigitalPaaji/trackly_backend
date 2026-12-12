import express from "express"
import { createUserPackage, deletePackage, getALLUserPackage, UpdatePackage } from "./userPackage.Controller";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";

const routes = express.Router();



routes.post("/create",verifySuperAdminMid,createUserPackage)
routes.get("/get",verifySuperAdminMid,getALLUserPackage)
routes.delete("/delete/:id",verifySuperAdminMid,deletePackage)
routes.put("/update/:id",verifySuperAdminMid,UpdatePackage)




export default routes