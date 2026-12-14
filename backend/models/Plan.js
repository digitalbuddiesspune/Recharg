import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    planId: { type: String, required: true },
    billerId: { type: String, required: true, index: true },
    categoryType: String,
    categorySubType: String,
    amountInRupees: { type: Number, required: true },
    planDesc: String,
    planAddnlInfo: [
      {
        paramName: String,
        paramValue: String,
      },
    ],
    effectiveFrom: String,
    effectiveTo: String,
    status: { type: String, enum: ["ACTIVE", "DEACTIVATED"], default: "ACTIVE" },
  },
  { timestamps: true }
);

planSchema.index({ billerId: 1, planId: 1 }, { unique: true });

export default mongoose.model("Plan", planSchema);
