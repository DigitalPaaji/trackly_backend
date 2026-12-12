import mongoose, { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";


const UserPackageSchema = new Schema({
    superAdminId:{
        type:mongoose.Types.ObjectId,
        ref:"SuperAdmin"
    },
    title:{
        type:String,
        required:true,
        trim:true
    },
    fields:{
        type:Number,
       required:true,
    },
    price:{
        type:Number,
       required:true,
       min: [0, "Price cannot be negative"],
    },
     des:{
        type:String,
        default:""
     },
     color:{
        type:String,
        default:"#6366f1"
     }



},{timestamps:true})


const UserPackage = tracklyDB.models.UserPackage || tracklyDB.model("UserPackage",UserPackageSchema)
export default UserPackage;
  