
import mongoose, { Schema, Document, Model } from "mongoose";
import { tracklyDB } from "../../config/database";

export interface ISuperAdmin extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  active: boolean;
  lastLogin?: Date;
  createdAt: Date;
  defaule:false,
  createAdmins:Number,
  createUser:Number,
  admincreated:mongoose.Types.ObjectId[];
  usercreated:mongoose.Types.ObjectId[];
  validity: Date;
  updatedAt: Date;
}

const superAdminSchema = new Schema<ISuperAdmin>(
  {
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
    active: {
      type: Boolean,
      default: true,
    },
    defaule:{
      type:Boolean,
      default:false
    },
    createAdmins:{
      type:Number,
      default:10
    },
    admincreated:[
      {type:mongoose.Types.ObjectId,
        ref:""
      }
    ],
    usercreated:[
      {type:mongoose.Types.ObjectId,
        ref:"User"
      }
    ],

   validity:{
   type:Date,
   default:null
    },

     createUser:{
      type:Number,
      default:20
    },
    lastLogin: Date,
  },
  { timestamps: true }
);

const SuperAdmin =
  tracklyDB.models.SuperAdmin ||
  tracklyDB.model<ISuperAdmin>("SuperAdmin", superAdminSchema);

export default SuperAdmin;
