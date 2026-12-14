import mongoose, { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";




const LeadSchema = new Schema({
  admin_id:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Admin",
    default:null
},
  createby:{
    type:mongoose.Schema.Types.ObjectId,
    required: true,
    refPath:"createbyModel"
   },
     createbyModel:{
       type: String,
      required: true,
      enum: ["User","SubUser"],
      },
     fields: {
     type: Map,
    of: String,
     default: {},
     },
      User_Id:{
              type:mongoose.Types.ObjectId,
              ref:"User",
             default:null
         },
     leadSetupId:{
      type:mongoose.Schema.Types.ObjectId,
       ref:"LeadSetup",
        required: true,
     },
      lastFollowup: {
      type:mongoose.Schema.Types.ObjectId,
      ref:"FollowUp",
      default: null,
     },
    nextFollowup: {
      type: Date,
      default: null,
      index: true,
    },
     status: {
      type: String,
      enum: ["new", "contacted", "interested", "converted", "lost"],
      default: "new",
      index: true,
    },


} ,{
    timestamps: true,
  })

  const Lead =  (tracklyDB.models.Lead) || tracklyDB.model("Lead",LeadSchema)

  export default Lead




