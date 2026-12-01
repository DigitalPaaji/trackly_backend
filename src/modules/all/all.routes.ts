import express from "express";
import { commonLogin, SendOtpFormAdmin, verifyOtpFormAdmin } from "./all.controller";

const routes = express.Router()

routes.post("/login",commonLogin)
routes.post("/account-requests",SendOtpFormAdmin)
routes.post("/verify-otp",verifyOtpFormAdmin)

export default routes 