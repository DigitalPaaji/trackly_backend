import express from "express";
import { CreateFieldsAdmin, editLeadSetup, getAllLeadSetup, getSubuserSetUp } from "./LeadSetup.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
const routes = express.Router()


routes.post("/fields/create",verifyAdminMid,CreateFieldsAdmin)
routes.get("/fields/get",verifyAdminMid,getAllLeadSetup)
routes.get("/fields/get/:id",verifyAdminMid,getSubuserSetUp)
routes.put("/fields/update/:id",verifyAdminMid,editLeadSetup)


export default routes