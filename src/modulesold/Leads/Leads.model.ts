import mongoose, { model, models, Schema } from "mongoose";




const LeadSchema = new Schema({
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
     fields: {
  type: Map,
  of: String,
  default: {},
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

  const Lead =  (models.Lead) || model("Lead",LeadSchema)

  export default Lead




