import express from "express"
import { getPackage } from "./userPackage.Controller";
import { verifyUserMid } from "../../middlewere/verifyUser";


const routes = express.Router();

routes.get("/all",verifyUserMid,getPackage)

export default  routes