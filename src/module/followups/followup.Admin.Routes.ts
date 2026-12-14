import express from "express";
import { AddFollowAdmin, AddFollowUser, deleteFollowupAdmin, deleteFollowupUser, getFollowupsAdmin, getFollowupsUser, getUpComingFollowupsAdmin, getUpComingFollowupsUser } from "./followup.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";


const routes = express.Router();

routes.post("/add",verifyAdminMid,AddFollowAdmin)
routes.get("/get/:id",verifyAdminMid,getFollowupsAdmin)
routes.delete("/delete/:id",verifyAdminMid,deleteFollowupAdmin)
routes.get("/upcoming-followups",verifyAdminMid,getUpComingFollowupsAdmin)


export default routes