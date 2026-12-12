import express from "express";
import { CreateFieldsAdmin } from "./LeadSetup.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
const routes = express.Router()


routes.post("/fields/create",verifyAdminMid,CreateFieldsAdmin)



export default routes