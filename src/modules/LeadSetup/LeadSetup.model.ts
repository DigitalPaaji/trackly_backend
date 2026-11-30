
import mongoose, { Schema, Types, Model, Document } from "mongoose";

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
  admin: Types.ObjectId;
  fields: ILeadField[];
  showInTable:string[];
  createdAt: Date;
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
    admin: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      unique: true,
    },
    fields: {
      type: [leadFieldSchema],
      default: [], 
    },
    showInTable:{type:[String] }

  },

  { timestamps: true }
);

const LeadSetup: Model<ILeadSetup> =
  mongoose.models.LeadSetup ||
  mongoose.model<ILeadSetup>("LeadSetup", leadSetupSchema);

export default LeadSetup;
