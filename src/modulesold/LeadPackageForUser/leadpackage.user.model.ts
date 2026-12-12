import { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";



const userpackageSchema  = new Schema({
      title: {
      type: String,
      required: [true, "Package title is required"],
      unique: true,
      trim: true,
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
      active: {
      type: Boolean,
      default: true,
    },
    bydefault:{
        type:Boolean,
        default:false
    },
    des:[String]
},{timestamps:true})

const PackageUser = (tracklyDB.models.UserPackage) || tracklyDB.model("UserPackage",userpackageSchema) 

export default PackageUser