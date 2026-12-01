import mongoose, { model } from "mongoose";
import { Types } from "mongoose";
import { Schema } from "mongoose";

export interface IFollowUp {
  admin_id: mongoose.Types.ObjectId;
  createby: mongoose.Types.ObjectId;
  createbyModel: "Admin" | "SubUser";
  lead_id: Types.ObjectId;
  note: string;
  createdAt?: Date;
  updatedAt?: Date;
}
const followUpSchema = new Schema<IFollowUp>({
     admin_id:{
        type:mongoose.Types.ObjectId,
        ref:"Admin"
    },
     createby:{
        type:mongoose.Types.ObjectId,
        required: true,
        refPath:"createbyModel"
    },
      createbyModel:{
      type: String,
      required: true,
      enum: ["Admin", "SubUser"],
     },
      lead_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Lead"
    },
     note:{type:String,required:true},

},{timestamps:true})



const FollowUp = model<IFollowUp>("FollowUp",followUpSchema);


export default FollowUp;
