import express from "express";
import { verifySubUserMid } from "../../middlewere/verifySubAdmin";
import { getSubUser } from "./subUser.controller";

const routes = express.Router()


routes.get("/get",verifySubUserMid,getSubUser)


// getSubUser
export default routes;