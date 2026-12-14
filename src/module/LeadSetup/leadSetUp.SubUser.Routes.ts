

import express from "express";
import {  getSubuserSetUp } from "./LeadSetup.controller";
import { verifySubUserMid } from "../../middlewere/verifySubAdmin";

const routes = express.Router();


routes.get('/get/:id',verifySubUserMid,getSubuserSetUp)
// routes.put('/fields/updated',verifySubUserMid,upDateUserLeadSetUp)



export default routes