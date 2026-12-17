import express from "express";
import {  createTodoTaskBySubUSer, deleteTaskBySubuser, getTodoTaskBySubUser, updateTaskBySubUser} from "./Todo.controller";

import { verifySubUserMid } from "../../middlewere/verifySubAdmin";
const routes = express.Router()



routes.post("/create",verifySubUserMid,createTodoTaskBySubUSer)
routes.get("/get",verifySubUserMid,getTodoTaskBySubUser)
routes.put("/update/:id",verifySubUserMid,updateTaskBySubUser)
routes.delete("/delete/:id",verifySubUserMid,deleteTaskBySubuser)

   





export default routes

