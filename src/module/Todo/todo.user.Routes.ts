import express from "express";
import { createTodoTaskByAdmin, deleteTaskByAdmin, getTodoTaskByAdmin, updateTaskByAdmin} from "./Todo.controller";
import { verifyUserMid } from "../../middlewere/verifyUser";
const routes = express.Router()



routes.post("/create",verifyUserMid,createTodoTaskByAdmin)
routes.get("/get",verifyUserMid,getTodoTaskByAdmin)
routes.put("/update/:id",verifyUserMid,updateTaskByAdmin)
routes.delete("/delete/:id",verifyUserMid,deleteTaskByAdmin)

   





export default routes

