import express from "express";
import { AddFollowSubuser, deleteFollowupSubUser, getFollowupsSubUser, getUpComingFollowupsSubUsers } from "./followup.controller";
import { verifyUserMid } from "../../middlewere/verifyUser";
import { verifySubUserMid } from "../../middlewere/verifySubAdmin";


const routes = express.Router();

routes.post("/add",verifySubUserMid,AddFollowSubuser)
routes.get("/get/:id",verifySubUserMid,getFollowupsSubUser)
routes.delete("/delete/:id",verifySubUserMid,deleteFollowupSubUser)
routes.get("/upcoming-followups",verifySubUserMid,getUpComingFollowupsSubUsers)


export default routes