import express from "express";
import { createTodoTaskByAdmin, deleteTaskByAdmin, getTodoTaskByAdmin, updateTaskByAdmin} from "./Todo.controller";
import { verifyAdminMid } from "../../middlewere/verifyAdmin";
const routes = express.Router()



routes.post("/create",verifyAdminMid,createTodoTaskByAdmin)
routes.get("/get",verifyAdminMid,getTodoTaskByAdmin)
routes.put("/update/:id",verifyAdminMid,updateTaskByAdmin)
routes.delete("/delete/:id",verifyAdminMid,deleteTaskByAdmin)

   





export default routes

