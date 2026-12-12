import express from "express";
import { GetUserByNumber, rechargeUser } from "./user.controller";
import { verifySuperAdmin } from "../../middlewere/SuperAdminMid";

const routes = express.Router();

routes.get("/getbyphone/:phone",verifySuperAdmin,GetUserByNumber)
routes.post("/recharge/:id",verifySuperAdmin,rechargeUser)

export default routes 