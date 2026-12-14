import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    requestId: { type: String, required: true, index: true },
    txnRefId: { type: String, unique: true, sparse: true, index: true },
    approvalRefNumber: String,
    agentId: { type: String, required: true },
    billerId: { type: String, required: true, index: true },
    billerName: String,
    billerCategory: String,
    billerAdhoc: { type: Boolean, default: false },
    flowType: { type: String, enum: ["B2B", "B2C"], default: "B2C" },
    initChannel: { type: String, default: "INT" },
    agentDeviceInfo: {
      ip: String,
      mac: String,
      imei: String,
      os: String,
      app: String,
      initChannel: String,
    },
    customerInfo: {
      customerMobile: { type: String, index: true },
      customerEmail: String,
      customerAdhaar: String,
      customerPan: String,
    },
    remitterInfo: {
      remitterName: String,
      paymentRefId: String,
      paymentAccountInfo: String,
      paymentMode: String,
    },
    inputParams: [
      {
        paramName: String,
        paramValue: String,
      },
    ],
    billerResponse: {
      billAmount: String,
      billDate: String,
      billNumber: String,
      billPeriod: String,
      customerName: String,
      dueDate: String,
      amountOptions: [
        {
          amountName: String,
          amountValue: String,
        },
      ],
    },
    additionalInfo: [
      {
        infoName: String,
        infoValue: String,
      },
    ],
    amountInfo: {
      amount: { type: Number, required: true }, // in paise
      currency: { type: String, default: "356" },
      custConvFee: { type: Number, default: 0 },
      CCF1: { type: Number, default: 0 },
    },
    paymentMethod: {
      paymentMode: String,
      quickPay: { type: String, default: "N" },
      splitPay: { type: String, default: "N" },
    },
    responseCode: { type: String, default: "000" },
    responseReason: { type: String, default: "Successful" },
    txnRespType: { type: String, default: "FORWARD TYPE RESPONSE" },
    txnStatus: {
      type: String,
      enum: ["SUCCESS", "FAILURE", "AWAITED", "REFUNDED", "FETCHED"],
      default: "SUCCESS",
    },
    encryptedRequestPreview: String,
    mode: { type: String, enum: ["sandbox", "live"], default: "sandbox" },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
