import { model, models, Schema } from "mongoose";


const packageSchema = new Schema({
    title: {
      type: String,
      required: [true, "Package title is required"],
      unique: true,
      trim: true,
    },
    subusercreate:{ 
      type: Number,
      default:3
    },
    fields: {
      type: Number,
      required: [true, "Field limit is required"],
      min: [-1, "Invalid field limit"],
      default: 5,
      validate: {
        validator: (value: number) =>
          value === -1 || value >= 1,
        message: "Fields must be -1 (unlimited) or at least 1",
      },
      
    },
     price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
     active: {
      type: Boolean,
      default: true,
    },
    bydefault:{
        type:Boolean,
        default:false
    }

},{
    timestamps:true
})



const LeadPackage = (models.LeadPackage ) || model("LeadPackage", packageSchema);

  export default LeadPackage;
  

