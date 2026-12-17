import express from "express";
import { verifySuperAdmin } from "../../middlewere/SuperAdminMid";
import { createTodoTaskByCrm, deleteTaskByCrm, getTodoTaskByCrm, updateTaskByCrm } from "./Todo.controller";
const routes = express.Router()

routes.post("/create",verifySuperAdmin,createTodoTaskByCrm)
routes.get("/get",verifySuperAdmin,getTodoTaskByCrm)
routes.put("/update/:id",verifySuperAdmin,updateTaskByCrm)
routes.delete("/delete/:id",verifySuperAdmin,deleteTaskByCrm)

   





export default routes

