import express from "express";
import { CreateControllerAdmin, CreateControllerUser, getAllAdmin, getSingleLeadAdmin, UpdateLeadAdmin } from "./lead.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";

const routes  =  express.Router();


routes.post("/create/:id",verifyAdminMid,CreateControllerAdmin)
routes.get("/getleads/all/:id",verifyAdminMid,getAllAdmin)
routes.get("/getmylead/:id",verifyAdminMid,getSingleLeadAdmin)
routes.put("/update/:id",verifyAdminMid,UpdateLeadAdmin)
// 





export default  routes