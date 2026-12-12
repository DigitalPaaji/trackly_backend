import { Schema } from "mongoose";
import { tracklyDB } from "../../config/database";

const ExixtuserModel = new Schema({
email:{
    type:String,
    required:true,
    unique:true,
},
phone:{
  type:String,
    required:true,
    unique:true,  
},
role:{
    type:String,
    enum:["super_admin","user","admin","sub_user"],
    required:true,
   
}
},{timestamps:true});


const ExixtUser = tracklyDB.models.ExixtUser || tracklyDB.model("ExixtUser", ExixtuserModel);

export  default ExixtUser;

