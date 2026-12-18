import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true, index: true },
    requestId: String,
    txnRefId: { type: String, index: true },
    mobileNo: { type: String, index: true },
    fromDate: String,
    toDate: String,
    complaintType: {
      type: String,
      enum: ["Transaction", "Service"],
      default: "Transaction",
    },
    participationType: {
      type: String,
      enum: ["", "AGENT", "BILLER"],
      default: "",
    },
    agentId: String,
    billerId: String,
    complaintDesc: { type: String, required: true },
    servReason: String,
    complaintDisposition: { type: String, required: true },
    complaintAssigned: { type: String, default: "OU12" },
    complaintStatus: {
      type: String,
      enum: ["Assigned", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED", "REJECTED"],
      default: "Assigned",
    },
    complaintRemarks: { type: String, default: "Assigned to BBPOU for investigation" },
    responseCode: { type: String, default: "000" },
    responseReason: { type: String, default: "SUCCESS" },
    mode: { type: String, enum: ["sandbox", "live"], default: "sandbox" },
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", complaintSchema);
