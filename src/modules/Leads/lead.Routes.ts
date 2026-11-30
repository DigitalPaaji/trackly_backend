import express from "express";
import { verifyAccess } from "../../middlewere/AccessMiddlwere";
import { CreateController, getAll, getLeadSetup, getSingleLead, UpdateLead } from "./lead.controller";

const routes = express.Router();

routes.post("/create",verifyAccess,CreateController)
routes.get("/getleads/setup",verifyAccess,getLeadSetup)
routes.get("/getleads/all",verifyAccess,getAll)
routes.get("/getlead/:id",verifyAccess,getSingleLead)
routes.put("/update/:id",verifyAccess,UpdateLead)

export default routes
