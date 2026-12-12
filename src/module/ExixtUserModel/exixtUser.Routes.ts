
import express from "express";
import { LoginAll } from "./exixtUser.controller";
const routes = express.Router()


routes.post("/login",LoginAll)


export default routes
