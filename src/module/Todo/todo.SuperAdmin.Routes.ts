import express from "express";
import {  createTodoTaskBySuper_Admin, deleteTaskBySuperAdminAdmin, getTodoTaskBySuperAdmin, updateTaskBySuperAdminAdmin} from "./Todo.controller";
import { verifySuperAdminMid } from "../../middlewere/verifySuperAdmin";
const routes = express.Router()



routes.post("/create",verifySuperAdminMid,createTodoTaskBySuper_Admin)
routes.get("/get",verifySuperAdminMid,getTodoTaskBySuperAdmin)
routes.put("/update/:id",verifySuperAdminMid,updateTaskBySuperAdminAdmin)
routes.delete("/delete/:id",verifySuperAdminMid,deleteTaskBySuperAdminAdmin)

   





export default routes

