import express from "express";
import { getUser, getUserData_DashBoard, LoginUser, logoutUser, SendOtpFormAdmin, verifyOtpFormAdmin } from "./user.controller";
import { verifyUserMid } from "../../middlewere/verifyUser";




const routes = express.Router();

routes.post("/login",LoginUser)
routes.post("/account-requests",SendOtpFormAdmin)
routes.post("/verify-otp",verifyOtpFormAdmin)
routes.get("/getuser",verifyUserMid,getUser)
routes.get("/getdashboard",verifyUserMid,getUserData_DashBoard)
routes.get("/logout",verifyUserMid,logoutUser)


export default routes

