import mongoose  from "mongoose";
import { Types } from "mongoose";
import { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";

export interface IFollowUp {
  admin_id: mongoose.Types.ObjectId | null;
  createby: mongoose.ObjectId;
  createbyModel: "User" | "SubUser";
  lead_id: Types.ObjectId;
  User_Id:Types.ObjectId | null;
  note: string;
  createdAt?: Date;
  updatedAt?: Date;
}
const followUpSchema = new Schema<IFollowUp>({
     admin_id:{
        type:mongoose.Types.ObjectId,
        ref:"Admin",
        default:null
    },
    User_Id:{
         type:mongoose.Types.ObjectId,
         ref:"User",
        default:null
    },
     createby:{
        type:mongoose.Types.ObjectId,
        required: true,
        refPath:"createbyModel"
    },
      createbyModel:{
      type: String,
      required: true,
      enum: ["User","SubUser"],
     },
      lead_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Lead"
    },
     note:{type:String,required:true},

},{timestamps:true})



const FollowUp = tracklyDB.model<IFollowUp>("FollowUp",followUpSchema);


export default FollowUp;
