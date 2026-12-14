import express from "express";
import { CreateControllerSub_User, getAllLeadSub_User, getSingleLeadSub_User, UpdateLeadSub_user } from "./lead.controller";
import { verifySubUserMid } from "../../middlewere/verifySubAdmin";

const routes = express.Router();

routes.post("/create",verifySubUserMid,CreateControllerSub_User)
routes.get("/getleads/all/:id",verifySubUserMid,getAllLeadSub_User)
routes.get("/getmylead/:id",verifySubUserMid,getSingleLeadSub_User)
routes.put("/update/:id",verifySubUserMid,UpdateLeadSub_user)


export default routes

