import express from "express";
import { verifySubUserMid } from "../../middlewere/verifySubAdmin";
import { getSubUser, getSubUserDashboardData, logoutSubUser } from "./subUser.controller";

const routes = express.Router()


routes.get("/get",verifySubUserMid,getSubUser)
routes.get("/logout",verifySubUserMid,logoutSubUser)
routes.get("/dashboard",verifySubUserMid,getSubUserDashboardData)

// getSubUser
export default routes;