import express from "express";
import {rechagePlane} from "./BuyPackage.controller"
import { verifyAdminMid } from "../../middlewere/verifyAdmin";

const routes = express.Router();

routes.post("/purchase",verifyAdminMid,rechagePlane)

export default routes