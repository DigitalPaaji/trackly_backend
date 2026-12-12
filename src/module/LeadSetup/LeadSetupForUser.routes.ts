import express from "express";
import { verifyUserMid } from "../../middlewere/verifyUser";
import { getmySetup, upDateUserLeadSetUp } from "./LeadSetup.controller";

const routes = express.Router();


routes.get('/get',verifyUserMid,getmySetup)
routes.put('/fields/updated',verifyUserMid,upDateUserLeadSetUp)



export default routes