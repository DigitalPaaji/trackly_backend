import express from "express";
import { getUser, LoginUser, SendOtpFormAdmin, verifyOtpFormAdmin } from "./user.controller";
import { verifyUserMid } from "../../middlewere/verifyUser";




const routes = express.Router();

routes.post("/login",LoginUser)
routes.post("/account-requests",SendOtpFormAdmin)
routes.post("/verify-otp",verifyOtpFormAdmin)
routes.get("/getuser",verifyUserMid,getUser)


export default routes

