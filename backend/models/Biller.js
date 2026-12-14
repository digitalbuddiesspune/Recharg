import mongoose from "mongoose";

const paramInfoSchema = new mongoose.Schema(
  {
    paramName: String,
    dataType: String,
    isOptional: Boolean,
    minLength: Number,
    maxLength: Number,
    regEx: String,
    visibility: Boolean,
    values: String,
  },
  { _id: false }
);

const modeChannelLimitSchema = new mongoose.Schema(
  {
    name: String,
    minAmount: Number,
    maxAmount: Number,
  },
  { _id: false }
);

const billerSchema = new mongoose.Schema(
  {
    billerId: { type: String, required: true, unique: true, index: true },
    billerAliasName: String,
    billerName: { type: String, required: true },
    billerCategory: { type: String, required: true, index: true },
    billerAdhoc: { type: Boolean, default: false },
    billerCoverage: String,
    billerFetchRequiremet: {
      type: String,
      enum: ["MANDATORY", "OPTIONAL", "NOT_SUPPORTED"],
      default: "NOT_SUPPORTED",
    },
    billerPaymentExactness: String,
    billerSupportBillValidation: {
      type: String,
      enum: ["MANDATORY", "OPTIONAL", "NOT_SUPPORTED"],
      default: "NOT_SUPPORTED",
    },
    supportPendingStatus: { type: String, default: "No" },
    supportDeemed: { type: String, default: "No" },
    billerStatus: { type: String, default: "ACTIVE" },
    billerTimeout: String,
    billerDescription: String,
    billerAmountOptions: String,
    rechargeAmountInValidationRequest: String,
    planMdmRequirement: { type: String, default: "NOT_SUPPORTED" },
    billerResponseType: { type: String, default: "SINGLE" },
    billerInputParams: [paramInfoSchema],
    billerPaymentModes: [modeChannelLimitSchema],
    billerPaymentChannels: [modeChannelLimitSchema],
    interchangeFeeCCF1: {
      feeCode: String,
      feeDirection: String,
      flatFee: Number,
      percentFee: Number,
      feeMinAmt: Number,
      feeMaxAmt: Number,
    },
    lastSyncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Biller", billerSchema);
