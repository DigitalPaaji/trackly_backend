import mongoose, { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";


const userSchema = new Schema({
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique:true,
      trim: true,
    },
    phone: {
           type: String,
           required: true,
           trim: true,
           unique:true,
         },
    password: {
           type: String,
           required: true,
           select: false,
         },

      whatsapp:{
        sendfollowup:{
            type:Boolean,
            default:false
        }
     },
     role:{
        type:String,
        enum:["user","admin","subuser"],
        default:"user"
     },
     
     sup_admin:{
        type:mongoose.Types.ObjectId,
        ref:"SuperAdmin",
        default:null
     },
     selectPackage:{
        type:mongoose.Types.ObjectId,
        refPath:"createbyModel",
        default:null 
     },
      createbyModel:{
          type: String,
        //  required: true,
         enum: ["UserPackage", "AdminPackage"],
      },
     fieldscount:{
      type:Number,
      default:4
     },
     formCount:{
      type:Number,
      default:1
     },
  
     access:[] ,
      status:{
        type:String,
        enum:["accept","rejected"],
        default:"accept"
         },
      reject_reson:{
     type:String,
       dafault:""
      },
     validity:{
   type:Date,
   default:null
      },
        
      bizcategory:{
       type:String,
       required:true
      },
      
     wallet:{
     type:Number,
     default:0
     }


},{
    timestamps:true
})


const User = (tracklyDB.models.User) ||  tracklyDB.model("User",userSchema);
export default User


