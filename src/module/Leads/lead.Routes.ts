import express from "express";
import { verifyAccess } from "../../middlewere/AccessMiddlwere";
// import { CreateController, getAll, getLeadSetup, getSingleLead, UpdateLead } from "./lead.controller";

const routes = express.Router();

// routes.post("/create/:id",verifyAccess,CreateController)
// routes.get("/getleads/setup/:id",verifyAccess,getLeadSetup)
// // routes.get("/getleads/setup",verifyAccess,getLeadSetup)
// routes.get("/getleads/all/:id",verifyAccess,getAll)
// routes.get("/getlead/:id",verifyAccess,getSingleLead)
// routes.put("/update/:id",verifyAccess,UpdateLead)

export default routes
