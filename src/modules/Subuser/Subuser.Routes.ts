import express from "express"
import { CreateSubuser, deleteSubuser, GetAllUser, loginSubUser, verifysubIUser } from "./Subuser.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
import { verifySubUserMid } from "../../middlewere/verifySubAdmin";
const routes = express.Router();



routes.post("/create",verifyAdminMid,CreateSubuser)
routes.get("/get",verifyAdminMid,GetAllUser)
routes.delete("/delete/:id",verifyAdminMid,deleteSubuser)

routes.post("/login",loginSubUser)
routes.get("/getsubuser",verifySubUserMid,verifysubIUser)
// verifySubUserMid
export default routes


// CreateSubuser