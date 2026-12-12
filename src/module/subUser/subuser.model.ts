import mongoose, { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";



const subuserSchema = new Schema({
    admin:{
        type:mongoose.Types.ObjectId,
        ref:"User"
    },
     sup_admin:{
        type:mongoose.Types.ObjectId,
        ref:"SuperAdmin"
    },
    leadSetUpId:[{
        type:mongoose.Types.ObjectId,
        ref:"LeadSetup",
      
    }],
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
},{timestamps:true})




const Sub_user = tracklyDB.models.SubUser || tracklyDB.model("SubUser",subuserSchema)

export default Sub_user;