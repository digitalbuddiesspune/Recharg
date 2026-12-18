import { Router } from "express";
import {
  getDashboardMeta,
  fetchBillerInfo,
  listBillers,
  fetchBill,
  payBill,
  listTransactions,
  sendTxnSearchOtp,
  verifyTxnSearchOtp,
  checkTransactionStatus,
  registerComplaint,
  trackComplaint,
  listComplaints,
  validateBiller,
  pullPlans,
  listPlans,
  calculateCCF1Handler,
  enquireDeposit,
  receivePushNotification,
  simulatePushNotification,
  listPushNotifications,
  lookupMobileOperator,
} from "../controllers/bbpsController.js";

const router = Router();

// Overview & Spec Metadata (Pages 6-10)
router.get("/meta", getDashboardMeta);

// 1. Biller Info API (MDM) — Page 11
router.post("/biller-info", fetchBillerInfo);
router.get("/billers", listBillers);

// 2. Bill Fetch API — Page 22
router.post("/bill-fetch", fetchBill);

// 3. Bill Payment API — Page 32
router.post("/bill-pay", payBill);
router.get("/transactions", listTransactions);

// 4. Transaction Status API — Page 46 (+ Mobile OTP authentication)
router.post("/transaction-status/send-otp", sendTxnSearchOtp);
router.post("/transaction-status/verify-otp", verifyTxnSearchOtp);
router.post("/transaction-status", checkTransactionStatus);

// 5 & 6. Complaint Registration & Tracking API (ver=2.0) — Pages 51-57
router.post("/complaints/register", registerComplaint);
router.post("/complaints/track", trackComplaint);
router.get("/complaints", listComplaints);

// 7. Biller Validation API — Page 58
router.post("/bill-validate", validateBiller);

// 8. Plan Pull API — Page 63
router.post("/plans/pull", pullPlans);
router.get("/plans", listPlans);

// 9. CCF1 Tag Calculator — Pages 71-75
router.post("/ccf1/calculate", calculateCCF1Handler);

// 10. Deposit Enquiry API — Pages 76-78
router.post("/deposit-enquiry", enquireDeposit);

// 11. Push Notification API (Webhook + Simulator) — Pages 79-80
router.post("/push-notification", receivePushNotification);
router.post("/push-notifications/simulate", simulatePushNotification);
router.get("/push-notifications", listPushNotifications);

// 12. Mobile Operator & Circle Auto-Detection
router.post("/operator-lookup", lookupMobileOperator);
router.get("/operator-lookup/:mobile", lookupMobileOperator);

export default router;
