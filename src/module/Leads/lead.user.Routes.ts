import express from "express";
import { verifyUserMid } from "../../middlewere/verifyUser";
import { CreateControllerUser, getAllLeadUser, getSingleLeadUser, UpdateLeadUser } from "./lead.controller";

const routes = express.Router();


routes.post("/create",verifyUserMid,CreateControllerUser)
routes.get("/get",verifyUserMid,getAllLeadUser)
routes.get("/getlead/:id",verifyUserMid,getSingleLeadUser)
routes.put("/update/:id",verifyUserMid,UpdateLeadUser)





export default routes

