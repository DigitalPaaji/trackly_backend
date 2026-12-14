
import mongoose, { Schema, Types, Model, Document } from "mongoose";
import { tracklyDB } from "../../config/database";

export type LeadFieldType ="text" |
        "textarea" |
        "email" |
        "number" |
        "phone" |
        "password" |
        "url" |
        "date" |
        "time" |
        "datetime" |
        "month" |
        "week" |
        "color" |
        "select" |
        "radio" |
        "checkbox" |
        "paragraph" |
        "divider";

export interface ILeadField {
  label: string;
  type: LeadFieldType;
  required: boolean;
  options: string[];
  placeholder?: string;
  disabled: boolean;
  showInTable: boolean;
  unique:Boolean
   _id?: Types.ObjectId;
}

export interface ILeadSetup extends Document {
  user: Types.ObjectId;
  assign_sub_user: Types.ObjectId;
  fields: ILeadField[];
  title:string;
  showInTable:string[];
  leadCount:number;
  createdAt: Date;
  createbyModel:"User" | "SubUser";
  updatedAt: Date;
}

const leadFieldSchema = new Schema<ILeadField>(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },
      type: {
      type: String,
      enum: [
        "text",
        "textarea",
        "email",
        "number",
        "phone",
        "password",
        "url",
        "date",
        "time",
        "datetime",
        "month",
        "week",
        "color",
        "select",
        "radio",
        "checkbox",
        "paragraph",
        "divider",
      ],
      required: true,
    },


  placeholder: {
      type: String,
      default: "",
    },

      required: {
      type: Boolean,
      default: false,
    },

    disabled: {
      type: Boolean,
      default: false,
    },

    options: [{type:String}],

   
    showInTable: {
        type: Boolean,
          default: true,},
   
    unique:{
      type: Boolean,
  default: false,   
    }
  },
  { _id: true }
);

const leadSetupSchema = new Schema<ILeadSetup>(
  {
    
    
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
     },

     title:{
      type:String,
      required:true
     },

    fields: {
      type: [leadFieldSchema],
      default: [], 
    },
    
   
    
  showInTable:{type:[String] },
    leadCount:{
    type:Number,
    default:0
  },
  assign_sub_user:{
    type:mongoose.Types.ObjectId,
      refPath:"createbyModel"
  },
   createbyModel:{
       type: String,
      required: true,
      enum: ["User","SubUser"],
      },

  },

  { timestamps: true }
);

const LeadSetup = tracklyDB.models.LeadSetup || tracklyDB.model<ILeadSetup>("LeadSetup", leadSetupSchema);

export default LeadSetup;
 