import express from "express";


import { verifyAdminMid } from "../../middlewere/verifyAdmin";
import {  editFields, getLeadSetup } from "./LeadSetup.controller";

const routes = express.Router();


routes.get("/get",verifyAdminMid,getLeadSetup)
routes.post("/fields/create",verifyAdminMid,editFields)
// routes.put("/fields/:fieldId",verifyAdminMid,EditField)

 
export default routes
// getLeadSetup