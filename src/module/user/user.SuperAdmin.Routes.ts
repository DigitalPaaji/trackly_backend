import express from "express";
import { creatUserBySuperAdmin, getAllUserForSuperAdmin, makeUserAdmin } from "./user.controller";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";
const routes = express.Router();


routes.get("/get/user",verifySuperAdminMid,getAllUserForSuperAdmin);
routes.post("/create/user",verifySuperAdminMid,creatUserBySuperAdmin);
routes.patch("/make-admin/:id",verifySuperAdminMid,makeUserAdmin);





 

export default routes;