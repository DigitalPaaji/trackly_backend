
import mongoose, { Schema, Document, Types } from "mongoose";
import { tracklyDB } from "../../config/database";

export type TaskStatus =
  | "todo"
  | "in_progress"
  | "review"
  | "completed"
  | "cancelled";

export type TaskPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent";



export interface ITask extends Document {
  title: string;
  description?: string;


  createdBy: Types.ObjectId;
  createPath:"SuperAdmin"| "employee"|"SubUser"|"User";



  status: TaskStatus;
  priority: TaskPriority;

  startDate?: Date;
  dueDate?: Date;



  isCompleted: boolean;
  completedAt?: Date;


  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
       


    description: {
      type: String,
      default: "",
      maxlength: 10000,
    },

    
    createdBy: {
      type: Schema.Types.ObjectId,
      refPath: "createPath",
      required: true,
      index: true,
    },
    

    createPath:{
        type:String,
        enum:["SuperAdmin","employee","SubUser","User"],
        required:true,
    },


    status: {
      type: String,
      enum: [
        "todo",
        "in_progress",
        "review",
        "completed",
        "cancelled",
      ],
      default: "todo",
      index: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
      index: true,
    },

    startDate: Date,
    dueDate: Date,

   

    isCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    completedAt: Date,
  },
  {
    timestamps: true,
  }
);









const TaskModel =
  tracklyDB.models.Task ||
  tracklyDB.model<ITask>("Task", TaskSchema);

export default TaskModel;
