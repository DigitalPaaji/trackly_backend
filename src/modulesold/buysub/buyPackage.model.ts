import mongoose, { model, models, Schema } from "mongoose";



export const  BuySubSchema = new Schema({
    package_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"LeadPackage",
        required:true

    },
    admin_id:{
       type:mongoose.Schema.Types.ObjectId,
        ref:"Admin" ,
        required:true

    },
    amount:{
        type:Number,
       required:true
    },
    months:{
        type:Number,
       required:true
    }
},{timestamps:true})

const BuyPack = (models.BuyPack ) || model("BuyPack", BuySubSchema);

export default BuyPack;