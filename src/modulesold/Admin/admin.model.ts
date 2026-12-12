
import mongoose, { Schema, Document, Model, Types } from "mongoose";


interface IWhatsapp {
    sendfollowup:Boolean
}


export interface IAdmin extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  whatsapp:IWhatsapp;
  active: boolean;
  validity:Date;
  subusercreate:Number;
  filedsCreates:Number;
  wallet:Number;
  leadpageCount:Number;
  show_in_table:string[];
  activeplan:mongoose.Types.ObjectId;
  subuser:mongoose.Types.ObjectId[];
  leadpageActive:mongoose.Types.ObjectId[];
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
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
     leadpageCount:{
      type:Number,
      default:1
     },

     leadpageActive:[{
     type:mongoose.Schema.Types.ObjectId,
     ref:"LeadSetup"
     }],
     validity:{
        type:Date,
        required:true
     },

     subusercreate:{
      type:Number,
      default:3
     },
      filedsCreates:{
         type:Number,
         default:4
      },
      activeplan:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"LeadPackage"
      },

      subuser:[{
      type:mongoose.Schema.Types.ObjectId,
       ref:"SubUser"
      }]
      ,
    active: {
      type: Boolean,
      default: true,
    },
    wallet:{
      type:Number,
      default:0
    },
  
    lastLogin: Date,
  },
  { timestamps: true }
);

adminSchema.index({ email: 1 }, { unique: true });
adminSchema.index({ phone: 1 }, { unique: true });

const Admin: Model<IAdmin> =
  mongoose.models.Admin ||
  mongoose.model<IAdmin>("Admin", adminSchema);

export default Admin;
