import mongoose from "mongoose";

const pushNotificationSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ["PAYMENT_STATUS_UPDATE", "REFUND", "UNKNOWN"],
      default: "PAYMENT_STATUS_UPDATE",
    },
    responseCode: String,
    responseReason: String,
    txnRefId: { type: String, index: true },
    requestId: String,
    approvalRefNumber: String,
    txnRespType: String,
    respAmount: String,
    custConvFee: String,
    respCustomerName: String,
    respBillNumber: String,
    respBillDate: String,
    respDueDate: String,
    wasEncrypted: { type: Boolean, default: false },
    encryptedPayload: String,
    rawPayload: mongoose.Schema.Types.Mixed,
    sourceIp: String,
    transactionUpdated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("PushNotification", pushNotificationSchema);
