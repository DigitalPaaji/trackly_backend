import express from "express"
import { buyPackage, getPackage } from "./userPackage.Controller";
import { verifyUserMid } from "../../middlewere/verifyUser";


const routes = express.Router();

routes.get("/all",verifyUserMid,getPackage)
routes.post("/buy",verifyUserMid,buyPackage)

export default  routes