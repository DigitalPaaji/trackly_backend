import express from "express";
import { createSuperAdmin, getAllSuperAdmin } from "./superAdmin.Controller";

import { verifySuperAdmin } from "../../middlewere/SuperAdminMid";

const routes = express.Router();

  routes.post("/create",verifySuperAdmin,createSuperAdmin)
  routes.get("/get",verifySuperAdmin,getAllSuperAdmin)

   
export default routes