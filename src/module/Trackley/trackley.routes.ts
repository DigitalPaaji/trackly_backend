import express from "express";
import { verifySuperAdmin } from "../../middlewere/SuperAdminMid";
import { aproveUser, getAllSuperAdmin, getRegisterUser, setAsSuperAdmin } from "./SuperAdmin.controller";
const routes = express.Router()



routes.get("/register_user/get",verifySuperAdmin,getRegisterUser)
routes.get("/super_admin/get",verifySuperAdmin,getAllSuperAdmin)
routes.put("/approve/user",verifySuperAdmin,aproveUser)
routes.put("/set/superadmin/:id",verifySuperAdmin,setAsSuperAdmin)



export default routes
