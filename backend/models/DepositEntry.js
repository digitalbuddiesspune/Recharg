import mongoose from "mongoose";

const depositEntrySchema = new mongoose.Schema(
  {
    instituteId: { type: String, default: "CC01" },
    agentId: { type: String, required: true, index: true },
    transactionId: { type: String, required: true, unique: true },
    requestId: { type: String, required: true },
    amount: { type: Number, required: true }, // in INR
    transType: { type: String, enum: ["DR", "CR"], required: true },
    datetime: { type: String, required: true },
    remarks: String,
  },
  { timestamps: true }
);

export default mongoose.model("DepositEntry", depositEntrySchema);
