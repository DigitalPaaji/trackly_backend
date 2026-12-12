import express from "express";
import { verifyAccess } from "../../middlewere/AccessMiddlwere";
// import { AddFollow, deleteFollowup, getFollowups, getUpComingFollowups } from "./followup.controller";


const routes = express.Router();

//  routes.post("/add",verifyAccess,AddFollow)
//  routes.get("/get/:id",verifyAccess,getFollowups)
//  routes.delete("/delete/:id",verifyAccess,deleteFollowup)
//  routes.get("/upcoming-followups",verifyAccess,getUpComingFollowups)

export default routes