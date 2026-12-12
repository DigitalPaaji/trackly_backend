import express from "express";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
import { createUser, DeleteSubUser, GetMySubUser } from "./subUser.controller";

const routes  = express.Router();

routes.get("/getall",verifyAdminMid,GetMySubUser)
routes.post("/create",verifyAdminMid,createUser)
routes.delete("/delete/:id",verifyAdminMid,DeleteSubUser)


export default routes