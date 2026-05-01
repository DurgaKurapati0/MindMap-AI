import mongoose from "mongoose";

const mindMapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true
    },
    inputText: {
      type: String,
      required: true
    },
    result: {
      type: Object,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const MindMap = mongoose.model("MindMap", mindMapSchema);

export default MindMap;
