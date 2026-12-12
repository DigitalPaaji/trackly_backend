import express from "express";
import { AddFollowUser, deleteFollowupUser, getFollowupsUser, getUpComingFollowupsUser } from "./followup.controller";
import { verifyUserMid } from "../../middlewere/verifyUser";


const routes = express.Router();

routes.post("/add",verifyUserMid,AddFollowUser)
routes.get("/get/:id",verifyUserMid,getFollowupsUser)
routes.delete("/delete/:id",verifyUserMid,deleteFollowupUser)
routes.get("/upcoming-followups",verifyUserMid,getUpComingFollowupsUser)


export default routes