import mongoose, { model } from "mongoose";
import { Schema } from "mongoose";


const followUpSchema = new Schema({
     admin_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Admin"
    },
     createby:{
        type:mongoose.Schema.Types.ObjectId,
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



const FollowUp = model("FollowUp",followUpSchema);


export default FollowUp;
