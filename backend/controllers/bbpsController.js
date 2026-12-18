import Biller from "../models/Biller.js";
import Transaction from "../models/Transaction.js";
import Complaint from "../models/Complaint.js";
import Plan from "../models/Plan.js";
import DepositEntry from "../models/DepositEntry.js";
import PushNotification from "../models/PushNotification.js";
import {
  BBPS_ENDPOINTS,
  PAYMENT_CHANNELS,
  INIT_CHANNELS,
  CHANNEL_PAYMENT_MATRIX,
  REMITTER_ACCOUNT_INFO_GUIDE,
  CREDIT_LOAN_DISABLED_MODES,
  INT_MOB_AGT_DISABLED_MODES,
  COMPLAINT_DISPOSITIONS,
  CMS_COOLING_PERIODS,
  VALIDATION_ERROR_CODES,
  CCF1_MANDATORY_CATEGORIES,
} from "../utility/bbpsConstants.js";
import {
  generateRequestId,
  generateTxnRefId,
  generateComplaintId,
  encryptAES128CBC,
  decryptAES128CBC,
  calculateCCF1,
  validateBillerId,
  validateAgentId,
  validateMobile,
  validatePan,
  validatePaymentAccountInfo,
} from "../utility/bbpsCrypto.js";
import {
  getBbpsConfig,
  sendBbpsRequest,
  SANDBOX_BILLERS,
  SANDBOX_PLANS,
} from "../utility/bbpsClient.js";
import {
  lookupOperatorDharun,
  lookupOperatorExternal,
  detectOperatorFallback,
} from "../utility/operatorLookup.js";
import {
  sendPaymentSuccessSms,
  sendComplaintRegisteredSms,
  sendTxnOtpSms,
} from "../utility/fast2smsService.js";

// Track MDM call count in memory (Page 11: max 15 MDM calls / 24h)
let mdmCallsWindow = { date: new Date().toISOString().slice(0, 10), count: 0 };

function recordMdmCall() {
  const today = new Date().toISOString().slice(0, 10);
  if (mdmCallsWindow.date !== today) {
    mdmCallsWindow = { date: today, count: 0 };
  }
  mdmCallsWindow.count += 1;
  return mdmCallsWindow.count;
}

async function ensureSeedDepositEntries(cfg) {
  const count = await DepositEntry.countDocuments();
  if (count > 0) return;

  const today = new Date().toISOString().slice(0, 10);
  await DepositEntry.insertMany([
    {
      instituteId: cfg.instituteId,
      agentId: cfg.agentId,
      transactionId: `${cfg.instituteId}2K110001`,
      requestId: generateRequestId(),
      amount: 250000.0,
      transType: "CR",
      datetime: `${today} 09:00:00`,
      remarks: "Opening Pool Deposit Credit",
    },
    {
      instituteId: cfg.instituteId,
      agentId: cfg.agentId,
      transactionId: `${cfg.instituteId}2K110400`,
      requestId: generateRequestId(),
      amount: 1160.0,
      transType: "DR",
      datetime: `${today} 11:35:30`,
      remarks: "BBPS Utility Bill Settlement",
    },
  ]);
}

// GET /api/bbps/meta
export async function getDashboardMeta(req, res) {
  try {
    const cfg = getBbpsConfig();
    await ensureSeedDepositEntries(cfg);

    const [
      billerCount,
      txnCount,
      complaintCount,
      planCount,
      pushCount,
      deposits,
    ] = await Promise.all([
      Biller.countDocuments(),
      Transaction.countDocuments({ txnStatus: { $ne: "FETCHED" } }),
      Complaint.countDocuments(),
      Plan.countDocuments(),
      PushNotification.countDocuments(),
      DepositEntry.find().lean(),
    ]);

    const currentBalance = deposits.reduce(
      (sum, entry) => sum + (entry.transType === "CR" ? entry.amount : -entry.amount),
      0
    );

    const today = new Date().toISOString().slice(0, 10);
    if (mdmCallsWindow.date !== today) mdmCallsWindow = { date: today, count: 0 };

    res.json({
      specVersion: "2.8.7",
      mode: cfg.mode,
      config: {
        baseUrl: cfg.baseUrl,
        instituteId: cfg.instituteId,
        agentId: cfg.agentId,
        timeoutMs: cfg.timeoutMs,
        hasLiveCredentials: cfg.mode === "live",
      },
      mdmQuota: {
        usedToday: mdmCallsWindow.count,
        dailyLimit: 15,
      },
      stats: {
        billerCount,
        txnCount,
        complaintCount,
        planCount,
        pushCount,
        currentBalance: +currentBalance.toFixed(2),
      },
      endpoints: BBPS_ENDPOINTS,
      paymentChannels: PAYMENT_CHANNELS,
      initChannels: INIT_CHANNELS,
      channelPaymentMatrix: CHANNEL_PAYMENT_MATRIX,
      remitterGuide: REMITTER_ACCOUNT_INFO_GUIDE,
      creditLoanDisabledModes: CREDIT_LOAN_DISABLED_MODES,
      intMobAgtDisabledModes: INT_MOB_AGT_DISABLED_MODES,
      complaintDispositions: COMPLAINT_DISPOSITIONS,
      cmsCoolingPeriods: CMS_COOLING_PERIODS,
      validationErrorCodes: VALIDATION_ERROR_CODES,
      ccf1MandatoryCategories: CCF1_MANDATORY_CATEGORIES,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// 1. BILLER INFO API (MDM) — Page 11
// POST /api/bbps/biller-info
export async function fetchBillerInfo(req, res) {
  try {
    const { billerIds = [], syncAll = false } = req.body || {};

    let idsToFetch = [];
    if (syncAll || !Array.isArray(billerIds) || billerIds.length === 0) {
      idsToFetch = SANDBOX_BILLERS.map((b) => b.billerId);
    } else {
      idsToFetch = billerIds.map((id) => String(id).trim()).filter(Boolean);
      if (idsToFetch.length > 2000) {
        return res.status(400).json({
          responseCode: "001",
          errorInfo: [{ errorCode: "MDM001", errorMessage: "At most 2000 billerIds allowed per request." }],
        });
      }
      const invalid = idsToFetch.filter((id) => !validateBillerId(id));
      if (invalid.length > 0) {
        return res.status(400).json({
          responseCode: "001",
          errorInfo: [
            {
              errorCode: "VE005",
              errorMessage: `Invalid Biller ID(s) (must be 14 alphanumeric characters): ${invalid.join(", ")}`,
            },
          ],
        });
      }
    }

    const mdmCallsToday = recordMdmCall();
    const requestPayload = { billerId: idsToFetch };

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.billerInfo.json,
      payload: requestPayload,
      ver: "1.0",
    });

    if (result.live) {
      return res.json({
        ...result.data,
        meta: {
          mode: "live",
          requestId: result.envelope.requestId,
          endpoint: result.envelope.url,
          mdmCallsToday,
          mdmDailyLimit: 15,
        },
      });
    }

    // Sandbox: match known billers or synthesize a valid MDM entry for custom 14-char ID
    const matched = idsToFetch.map((id) => {
      const found = SANDBOX_BILLERS.find((b) => b.billerId.toUpperCase() === id.toUpperCase());
      if (found) return found;
      return {
        billerId: id.toUpperCase(),
        billerAliasName: id.slice(0, 6).toUpperCase(),
        billerName: `BBPS BILLER ${id.toUpperCase()}`,
        billerCategory: "Electricity",
        billerAdhoc: false,
        billerCoverage: "IND",
        billerFetchRequiremet: "MANDATORY",
        billerPaymentExactness: "Exact",
        billerSupportBillValidation: "NOT_SUPPORTED",
        supportPendingStatus: "No",
        supportDeemed: "No",
        billerStatus: "ACTIVE",
        billerAmountOptions: "BASE_BILL_AMOUNT",
        rechargeAmountInValidationRequest: "NOT_SUPPORTED",
        planMdmRequirement: "NOT_SUPPORTED",
        billerResponseType: "SINGLE",
        billerDescription: "Sandbox synced BBPS biller",
        billerInputParams: [
          { paramName: "Consumer Number", dataType: "ALPHANUMERIC", isOptional: false, minLength: 6, maxLength: 16, visibility: true },
        ],
        billerPaymentModes: [
          { name: "UPI", minAmount: 100, maxAmount: 5000000 },
          { name: "Debit Card", minAmount: 100, maxAmount: 5000000 },
          { name: "Cash", minAmount: 100, maxAmount: 4999900 },
        ],
        billerPaymentChannels: [
          { name: "INT", minAmount: 100, maxAmount: 5000000 },
          { name: "MOB", minAmount: 100, maxAmount: 5000000 },
          { name: "AGT", minAmount: 100, maxAmount: 5000000 },
        ],
      };
    });

    // Persist/upsert in MongoDB cache
    await Promise.all(
      matched.map((b) =>
        Biller.findOneAndUpdate(
          { billerId: b.billerId },
          { ...b, lastSyncedAt: new Date() },
          { upsert: true, new: true }
        )
      )
    );

    res.json({
      responseCode: "000",
      biller: matched,
      errorInfo: [],
      meta: {
        mode: "sandbox",
        requestId: result.envelope.requestId,
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
        mdmCallsToday,
        mdmDailyLimit: 15,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// GET /api/bbps/billers
export async function listBillers(req, res) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== "ALL") filter.billerCategory = category;
    if (search) {
      filter.$or = [
        { billerName: { $regex: search, $options: "i" } },
        { billerId: { $regex: search, $options: "i" } },
        { billerAliasName: { $regex: search, $options: "i" } },
        { billerCategory: { $regex: search, $options: "i" } },
      ];
    }

    let billers = await Biller.find(filter).sort({ billerCategory: 1, billerName: 1 }).lean();

    // Auto-seed sandbox billers so consumer portal always has all operators ready
    if (!category && !search && billers.length < SANDBOX_BILLERS.length) {
      await Promise.all(
        SANDBOX_BILLERS.map((b) =>
          Biller.findOneAndUpdate(
            { billerId: b.billerId },
            { ...b, lastSyncedAt: new Date() },
            { upsert: true, new: true }
          )
        )
      );
      billers = await Biller.find().sort({ billerCategory: 1, billerName: 1 }).lean();
    }

    res.json({ count: billers.length, billers });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// 2. BILL FETCH API — Page 22
// POST /api/bbps/bill-fetch
export async function fetchBill(req, res) {
  try {
    const cfg = getBbpsConfig();
    const {
      agentId = cfg.agentId,
      billerId,
      agentDeviceInfo = {},
      customerInfo = {},
      inputParams = [],
    } = req.body || {};

    const errors = [];
    if (!validateAgentId(agentId)) errors.push({ errorCode: "VE002", errorMessage: "Agent ID must be 20 alphanumeric characters." });
    if (!validateBillerId(billerId)) errors.push({ errorCode: "VE005", errorMessage: "Biller ID must be 14 alphanumeric characters." });
    if (!validateMobile(customerInfo.customerMobile)) {
      errors.push({ errorCode: "E002", errorMessage: "Mobile number invalid (must be 10 digits starting with 6, 7, 8, or 9)." });
    }
    if (customerInfo.customerPan && !validatePan(customerInfo.customerPan)) {
      errors.push({ errorCode: "E018", errorMessage: "Invalid PAN format (expected AAAAA9999A)." });
    }
    if (customerInfo.customerAdhaar && !/^[A-Za-z0-9]{12}$/.test(String(customerInfo.customerAdhaar))) {
      errors.push({ errorCode: "E019", errorMessage: "Customer Aadhaar must be 12 alphanumeric characters." });
    }

    const initChannel = agentDeviceInfo.initChannel || "INT";
    if (!INIT_CHANNELS.includes(initChannel)) {
      errors.push({ errorCode: "E011", errorMessage: `Unsupported initChannel: ${initChannel}` });
    }
    if ((initChannel === "MOB" || initChannel === "MOBB") && (!agentDeviceInfo.imei || !agentDeviceInfo.os || !agentDeviceInfo.app)) {
      errors.push({ errorCode: "E012", errorMessage: "For MOB/MOBB channel, IP, IMEI, OS, and App parameters are mandatory." });
    }
    if ((initChannel === "INT" || initChannel === "INTB") && (!agentDeviceInfo.ip || !agentDeviceInfo.mac)) {
      errors.push({ errorCode: "E013", errorMessage: "For INT/INTB channel, IP and MAC parameters are mandatory." });
    }

    if (errors.length > 0) {
      return res.status(400).json({ responseCode: "001", errorInfo: errors });
    }

    const biller = await Biller.findOne({ billerId }).lean();
    const requestPayload = {
      agentId,
      billerAdhoc: biller ? biller.billerAdhoc : false,
      agentDeviceInfo: {
        initChannel,
        ip: agentDeviceInfo.ip || "192.168.1.10",
        ...(initChannel === "INT" || initChannel === "INTB" || initChannel === "AGT"
          ? { mac: agentDeviceInfo.mac || "01-23-45-67-89-AB" }
          : {}),
        ...(initChannel === "MOB" || initChannel === "MOBB"
          ? {
              imei: agentDeviceInfo.imei || "356938035643809",
              os: agentDeviceInfo.os || "android",
              app: agentDeviceInfo.app || "recharg-bbps",
            }
          : {}),
      },
      customerInfo: {
        customerMobile: String(customerInfo.customerMobile),
        customerEmail: customerInfo.customerEmail || "",
        customerAdhaar: customerInfo.customerAdhaar || "",
        customerPan: customerInfo.customerPan || "",
      },
      billerId,
      inputParams: {
        input: inputParams.map((p) => ({
          paramName: p.paramName,
          paramValue: String(p.paramValue ?? ""),
        })),
      },
    };

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.billFetch.json,
      payload: requestPayload,
      ver: "1.0",
    });

    if (result.live) {
      return res.json({
        ...result.data,
        requestId: result.envelope.requestId,
        meta: { mode: "live", endpoint: result.envelope.url },
      });
    }

    // Deterministic realistic sandbox bill fetch response (amounts in paise per Page 7)
    const now = new Date();
    const due = new Date(now.getTime() + 10 * 86400000);
    const fmtDate = (d) => d.toISOString().slice(0, 10);
    const seedVal = (inputParams[0]?.paramValue || "1000").toString();
    const numericSeed = seedVal.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    let billAmountPaise = ((numericSeed % 15) + 5) * 10000; // ₹500 - ₹1900 in paise
    let amountOptions = [];
    let additionalInfo = [];

    if (biller?.billerCategory === "Credit Card") {
      billAmountPaise = 1577000; // ₹15,770.00
      amountOptions = [
        { amountName: "Minimum Due Amount", amountValue: "150000" },
        { amountName: "Late Payment Fee", amountValue: "4000" },
      ];
      additionalInfo = [
        { infoName: "Minimum Due Amount", infoValue: "1500.00" },
        { infoName: "Unbilled Amount", infoValue: "3200.00" },
      ];
    } else if (biller?.billerCategory === "National Pension System") {
      const contribRs = Number(inputParams.find((p) => p.paramName.includes("Contribution"))?.paramValue || 1000);
      billAmountPaise = Math.max(500, contribRs) * 100;
      const ccf1 = calculateCCF1(billAmountPaise, biller.interchangeFeeCCF1?.flatFee || 100, biller.interchangeFeeCCF1?.percentFee || 1.2);
      additionalInfo = [
        { infoName: "Contribution Amount (Rs.)", infoValue: String(contribRs) },
        { infoName: "CCF1 Fee (Rs.) + GST", infoValue: String(ccf1.finalCCF1Rupees) },
        { infoName: "Consumer Note", infoValue: "YTD" },
      ];
    } else if (biller?.billerCategory === "LPG Gas") {
      billAmountPaise = 92300; // ₹923.00 (matches Page 30 sample!)
      additionalInfo = [
        { infoName: "Distributor Name", infoValue: "BillAvenue Gas Agency" },
        { infoName: "Consumer Number", infoValue: seedVal },
        { infoName: "Cylinder Type", infoValue: "14.2 KG Domestic" },
      ];
    } else {
      additionalInfo = [
        { infoName: "Billing Unit", infoValue: inputParams[1]?.paramValue || "4520" },
        { infoName: "Sanctioned Load", infoValue: "3 KW" },
      ];
    }

    const billerResponse = {
      billAmount: String(billAmountPaise),
      billDate: fmtDate(now),
      billNumber: `BILL${Date.now().toString().slice(-8)}`,
      billPeriod: now.toLocaleString("en-IN", { month: "short", year: "numeric" }),
      customerName: "Ramesh Agrawal",
      dueDate: fmtDate(due),
      ...(amountOptions.length ? { amountOptions } : {}),
    };

    // Save fetched snapshot so Bill Payment can reuse the exact requestId (Page 32 Note 1)
    await Transaction.create({
      requestId: result.envelope.requestId,
      agentId,
      billerId,
      billerName: biller?.billerName || billerId,
      billerCategory: biller?.billerCategory || "Utility",
      billerAdhoc: biller?.billerAdhoc || false,
      initChannel,
      agentDeviceInfo: requestPayload.agentDeviceInfo,
      customerInfo: requestPayload.customerInfo,
      inputParams: requestPayload.inputParams.input,
      billerResponse,
      additionalInfo,
      amountInfo: { amount: billAmountPaise, currency: "356", custConvFee: 0, CCF1: 0 },
      txnStatus: "FETCHED",
      encryptedRequestPreview: result.envelope.encRequestPreview,
      mode: "sandbox",
    });

    res.json({
      responseCode: "000",
      requestId: result.envelope.requestId,
      inputParams: requestPayload.inputParams,
      billerResponse,
      additionalInfo: { info: additionalInfo },
      meta: {
        mode: "sandbox",
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
        note: "Reuse this requestId in Bill Payment API when billerFetchRequiremet is MANDATORY.",
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// 3. BILL PAYMENT API — Page 32
// POST /api/bbps/bill-pay
export async function payBill(req, res) {
  try {
    const cfg = getBbpsConfig();
    const {
      requestId: suppliedRequestId,
      agentId = cfg.agentId,
      billerId,
      flowType = "B2C",
      agentDeviceInfo = {},
      customerInfo = {},
      remitterInfo = {},
      inputParams = [],
      billerResponse = null,
      additionalInfo = [],
      amountInfo = {},
      paymentMethod = {},
      simulateAwaited = false,
    } = req.body || {};

    const biller = await Biller.findOne({ billerId }).lean();
    const errors = [];

    if (!validateAgentId(agentId)) errors.push({ errorCode: "VE002", errorMessage: "Agent ID must be 20 alphanumeric characters." });
    if (!validateBillerId(billerId)) errors.push({ errorCode: "VE005", errorMessage: "Biller ID must be 14 alphanumeric characters." });
    if (!validateMobile(customerInfo.customerMobile)) {
      errors.push({ errorCode: "E031", errorMessage: "Mobile number invalid." });
    }

    const amountPaise = Number(amountInfo.amount);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      errors.push({ errorCode: "E040", errorMessage: "Amount must be a positive integer in paise (e.g. 10000 for ₹100)." });
    }

    const paymentMode = paymentMethod.paymentMode || "UPI";
    const initChannel = agentDeviceInfo.initChannel || "INT";

    // Page 23: NPCI disabled modes
    if (paymentMode === "NEFT" || paymentMode === "IMPS") {
      errors.push({ errorCode: "E042", errorMessage: `${paymentMode} payment mode is inactive per NPCI guidelines.` });
    }
    if (
      ["INT", "MOB", "AGT"].includes(initChannel) &&
      INT_MOB_AGT_DISABLED_MODES.includes(paymentMode)
    ) {
      errors.push({
        errorCode: "E043",
        errorMessage: `Payment mode "${paymentMode}" is disabled for channel ${initChannel} per BBPS v2.8.7.`,
      });
    }
    if (
      biller &&
      ["Credit Card", "Loan Repayment"].includes(biller.billerCategory) &&
      CREDIT_LOAN_DISABLED_MODES.includes(paymentMode)
    ) {
      errors.push({
        errorCode: "E044",
        errorMessage: `Payment mode "${paymentMode}" is disabled for ${biller.billerCategory} billers.`,
      });
    }

    // Page 23 & Page 45: RBI rule — PAN mandatory for Cash >= ₹50,000 (5,000,000 paise)
    if (paymentMode === "Cash" && amountPaise >= 5000000) {
      if (!customerInfo.customerPan || !validatePan(customerInfo.customerPan)) {
        errors.push({
          errorCode: "E049",
          errorMessage: '"Pan No." mandatory for Txn >= 50k, or use any other Payment Mode except Cash!',
        });
      }
    }

    // Page 23: Mandatory Remitter Info checks
    if (!remitterInfo.remitterName?.trim()) {
      errors.push({ errorCode: "E051", errorMessage: "Remitter Name is mandatory for all transactions." });
    }
    if (!remitterInfo.paymentRefId?.trim()) {
      errors.push({ errorCode: "E052", errorMessage: "PaymentRefId is mandatory for all transactions." });
    }
    const acctCheck = validatePaymentAccountInfo(paymentMode, remitterInfo.paymentAccountInfo);
    if (!acctCheck.valid) {
      errors.push({ errorCode: "E053", errorMessage: acctCheck.message });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        responseCode: "001",
        responseReason: "Failure",
        requestId: suppliedRequestId || generateRequestId(),
        errorInfo: errors,
      });
    }

    // Page 71-72: Auto-calculate CCF1 if biller requires it or CCF1 provided
    let ccf1Paise = Number(amountInfo.CCF1 || 0);
    if (
      biller &&
      (CCF1_MANDATORY_CATEGORIES.includes(biller.billerCategory) || biller.interchangeFeeCCF1?.feeCode === "CCF1") &&
      !amountInfo.CCF1
    ) {
      const calc = calculateCCF1(
        amountPaise,
        biller.interchangeFeeCCF1?.flatFee || 0,
        biller.interchangeFeeCCF1?.percentFee || 0
      );
      ccf1Paise = calc.finalCCF1Paise;
    }

    const requestPayload = {
      billerAdhoc: String(biller?.billerAdhoc ?? false),
      agentId,
      agentDeviceInfo: {
        initChannel,
        ip: agentDeviceInfo.ip || "192.168.1.10",
        mac: agentDeviceInfo.mac || "01-23-45-67-89-AB",
        ...(initChannel === "MOB" || initChannel === "MOBB"
          ? {
              imei: agentDeviceInfo.imei || "356938035643809",
              os: agentDeviceInfo.os || "android",
              app: agentDeviceInfo.app || "recharg-bbps",
            }
          : {}),
      },
      customerInfo: {
        customerMobile: String(customerInfo.customerMobile),
        customerEmail: customerInfo.customerEmail || "",
        customerAdhaar: customerInfo.customerAdhaar || "",
        customerPan: customerInfo.customerPan || "",
      },
      billerId,
      inputParams: {
        input: inputParams.map((p) => ({
          paramName: p.paramName,
          paramValue: String(p.paramValue ?? ""),
        })),
      },
      ...(billerResponse ? { billerResponse } : {}),
      ...(additionalInfo?.length ? { additionalInfo: { info: additionalInfo } } : {}),
      amountInfo: {
        amount: String(amountPaise),
        currency: String(amountInfo.currency || "356"),
        custConvFee: String(amountInfo.custConvFee || 0),
        ...(ccf1Paise > 0 ? { CCF1: String(ccf1Paise) } : {}),
      },
      paymentMethod: {
        paymentMode,
        quickPay: paymentMethod.quickPay || (biller?.billerFetchRequiremet === "MANDATORY" ? "N" : "Y"),
        splitPay: paymentMethod.splitPay || "N",
      },
      paymentInfo: {
        info: [
          { infoName: "Remitter Name", infoValue: remitterInfo.remitterName },
          { infoName: "PaymentRefId", infoValue: remitterInfo.paymentRefId },
          { infoName: "Payment Account Info", infoValue: remitterInfo.paymentAccountInfo },
          { infoName: "Payment Mode", infoValue: paymentMode },
        ],
      },
    };

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.billPayment.json,
      payload: requestPayload,
      ver: "1.0",
      existingRequestId: suppliedRequestId || null,
    });

    const finalCustConvFee = ccf1Paise > 0 ? ccf1Paise : Number(amountInfo.custConvFee || 0);
    const consumerNo =
      inputParams.find((p) => String(p?.paramValue || "").trim())?.paramValue ||
      customerInfo.customerMobile;
    const totalPaidPaise = amountPaise + finalCustConvFee;

    if (result.live) {
      let sms = null;
      if (result.data?.responseCode === "000" && result.data?.txnStatus !== "AWAITED") {
        const liveTxnRef =
          result.data?.txnRefId ||
          result.data?.txnReferenceId ||
          result.envelope.requestId;
        sms = await sendPaymentSuccessSms({
          mobile: customerInfo.customerMobile,
          amountPaise: totalPaidPaise,
          billerName: biller?.billerName || billerId,
          consumerNo,
          txnRefId: liveTxnRef,
          paymentChannel: initChannel,
        });
      }
      return res.json({
        ...result.data,
        ...(sms ? { sms } : {}),
        meta: { mode: "live", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const txnRefId = generateTxnRefId(cfg.instituteId);
    const approvalRefNumber = String(Math.floor(10000000 + Math.random() * 90000000));
    const txnStatus = simulateAwaited ? "AWAITED" : "SUCCESS";
    const responseReason = simulateAwaited ? "AWAITED" : "Successful";

    const savedTxn = await Transaction.findOneAndUpdate(
      { requestId: result.envelope.requestId, txnStatus: "FETCHED" },
      {
        requestId: result.envelope.requestId,
        txnRefId,
        approvalRefNumber,
        agentId,
        billerId,
        billerName: biller?.billerName || billerId,
        billerCategory: biller?.billerCategory || "Utility",
        billerAdhoc: biller?.billerAdhoc || false,
        flowType,
        initChannel,
        agentDeviceInfo: requestPayload.agentDeviceInfo,
        customerInfo: requestPayload.customerInfo,
        remitterInfo: {
          remitterName: remitterInfo.remitterName,
          paymentRefId: remitterInfo.paymentRefId,
          paymentAccountInfo: remitterInfo.paymentAccountInfo,
          paymentMode,
        },
        inputParams: requestPayload.inputParams.input,
        billerResponse: billerResponse || {
          billAmount: String(amountPaise),
          billDate: new Date().toISOString().slice(0, 10),
          billNumber: `RCPT${Date.now().toString().slice(-6)}`,
          customerName: remitterInfo.remitterName,
        },
        additionalInfo,
        amountInfo: {
          amount: amountPaise,
          currency: "356",
          custConvFee: finalCustConvFee,
          CCF1: ccf1Paise,
        },
        paymentMethod: requestPayload.paymentMethod,
        responseCode: "000",
        responseReason,
        txnRespType: "FORWARD TYPE RESPONSE",
        txnStatus,
        encryptedRequestPreview: result.envelope.encRequestPreview,
        mode: "sandbox",
      },
      { upsert: true, new: true }
    );

    // Record debit in Deposit Ledger for Deposit Enquiry API
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 19);
    await DepositEntry.create({
      instituteId: cfg.instituteId,
      agentId,
      transactionId: txnRefId,
      requestId: result.envelope.requestId,
      amount: +((amountPaise + finalCustConvFee) / 100).toFixed(2),
      transType: "DR",
      datetime: nowStr,
      remarks: `Bill Pay: ${biller?.billerAliasName || billerId} (${paymentMode})`,
    });

    // Send NPCI Payment Successful SMS via Fast2SMS when txn is SUCCESS
    const sms =
      txnStatus === "SUCCESS"
        ? await sendPaymentSuccessSms({
            mobile: customerInfo.customerMobile,
            amountPaise: totalPaidPaise,
            billerName: biller?.billerName || billerId,
            consumerNo,
            txnRefId,
            paymentChannel: initChannel,
          })
        : null;

    res.json({
      responseCode: "000",
      responseReason,
      txnRefId,
      requestId: result.envelope.requestId,
      approvalRefNumber,
      txnRespType: "FORWARD TYPE RESPONSE",
      txnStatus,
      respAmount: String(amountPaise),
      custConvFee: String(finalCustConvFee),
      ccf1: String(ccf1Paise),
      respBillNumber: savedTxn.billerResponse?.billNumber || "NA",
      respBillDate: savedTxn.billerResponse?.billDate || new Date().toISOString().slice(0, 10),
      respBillPeriod: savedTxn.billerResponse?.billPeriod || "NA",
      respCustomerName: savedTxn.billerResponse?.customerName || remitterInfo.remitterName,
      respDueDate: savedTxn.billerResponse?.dueDate || "NA",
      inputParams: requestPayload.inputParams,
      ...(sms ? { sms } : {}),
      meta: {
        mode: "sandbox",
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// GET /api/bbps/transactions
export async function listTransactions(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const transactions = await Transaction.find({ txnStatus: { $ne: "FETCHED" } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json({ count: transactions.length, transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// In-memory short-lived OTP store for Transaction Status search by Mobile + Date Range
const TXN_SEARCH_OTP_STORE = new Map();
const OTP_TTL_MS = 5 * 60 * 1000;

// POST /api/bbps/transaction-status/send-otp
export async function sendTxnSearchOtp(req, res) {
  try {
    const mobile = String(req.body?.mobile || "").trim();
    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        ok: false,
        error: "Please enter a valid 10-digit mobile number.",
      });
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + OTP_TTL_MS;
    TXN_SEARCH_OTP_STORE.set(mobile, { otp, expiresAt });

    const cfg = getBbpsConfig();
    const sms = await sendTxnOtpSms({ mobile, otp });
    res.json({
      ok: true,
      mobile,
      expiresInSeconds: 300,
      message: sms.sent
        ? `OTP sent via SMS to ${mobile}.`
        : `OTP generated for ${mobile}.`,
      sms,
      ...(cfg.mode !== "live" && !sms.sent ? { demoOtp: otp } : {}),
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
}

// POST /api/bbps/transaction-status/verify-otp
export async function verifyTxnSearchOtp(req, res) {
  try {
    const mobile = String(req.body?.mobile || "").trim();
    const otp = String(req.body?.otp || "").trim();
    if (!/^\d{10}$/.test(mobile) || !/^\d{4,6}$/.test(otp)) {
      return res.status(400).json({
        ok: false,
        error: "Valid 10-digit mobile number and OTP are required.",
      });
    }
    const entry = TXN_SEARCH_OTP_STORE.get(mobile);
    if (!entry || Date.now() > entry.expiresAt) {
      TXN_SEARCH_OTP_STORE.delete(mobile);
      return res.status(400).json({
        ok: false,
        error: "OTP expired or not generated. Please generate a new OTP.",
      });
    }
    if (entry.otp !== otp) {
      return res.status(400).json({
        ok: false,
        error: "Invalid OTP. Please check and try again.",
      });
    }
    TXN_SEARCH_OTP_STORE.delete(mobile);
    res.json({ ok: true, verified: true, mobile });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
}

// 4. TRANSACTION STATUS API — Page 46
// POST /api/bbps/transaction-status
export async function checkTransactionStatus(req, res) {
  try {
    const { trackingType, trackingValue, fromDate, toDate } = req.body || {};
    const validTypes = ["TRANS_REF_ID", "MOBILE_NO", "REQUEST_ID"];
    if (!validTypes.includes(trackingType)) {
      return res.status(400).json({
        responseCode: "205",
        responseReason: "FAILURE",
        errorInfo: [{ errorCode: "TS001", errorMessage: "trackingType must be TRANS_REF_ID, MOBILE_NO, or REQUEST_ID." }],
      });
    }

    const val = String(trackingValue || "").trim();
    if (trackingType === "TRANS_REF_ID" && val.length !== 12 && val.length !== 20) {
      return res.status(400).json({
        responseCode: "205",
        responseReason: "FAILURE",
        errorInfo: [{ errorCode: "TS002", errorMessage: "TRANS_REF_ID length must be 12 or 20 characters." }],
      });
    }
    if (trackingType === "MOBILE_NO") {
      if (!/^\d{10}$/.test(val)) {
        return res.status(400).json({
          responseCode: "205",
          responseReason: "FAILURE",
          errorInfo: [{ errorCode: "TS003", errorMessage: "MOBILE_NO must be 10 numeric digits." }],
        });
      }
      if (!fromDate || !toDate) {
        return res.status(400).json({
          responseCode: "205",
          responseReason: "FAILURE",
          errorInfo: [{ errorCode: "TS004", errorMessage: "fromDate and toDate (YYYY-MM-DD) are mandatory for MOBILE_NO tracking." }],
        });
      }
    }
    if (trackingType === "REQUEST_ID" && val.length !== 35) {
      return res.status(400).json({
        responseCode: "205",
        responseReason: "FAILURE",
        errorInfo: [{ errorCode: "TS005", errorMessage: "REQUEST_ID must be exactly 35 alphanumeric characters." }],
      });
    }

    const requestPayload = {
      trackingType,
      trackingValue: val,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    };

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.transactionStatus.json,
      payload: requestPayload,
      ver: "1.0",
    });

    if (result.live) {
      return res.json({
        ...result.data,
        meta: { mode: "live", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const query = { txnStatus: { $ne: "FETCHED" } };
    if (trackingType === "TRANS_REF_ID") query.txnRefId = val;
    if (trackingType === "REQUEST_ID") query.requestId = val;
    if (trackingType === "MOBILE_NO") {
      query["customerInfo.customerMobile"] = val;
      const start = new Date(`${fromDate}T00:00:00.000Z`);
      const end = new Date(`${toDate}T23:59:59.999Z`);
      query.createdAt = { $gte: start, $lte: end };
    }

    const docs = await Transaction.find(query).sort({ createdAt: -1 }).lean();
    if (docs.length === 0) {
      return res.json({
        responseCode: "205",
        responseReason: "FAILURE",
        statusRequestId: result.envelope.requestId,
        errorInfo: [{ errorCode: "V4008", errorMessage: `No Txn ID mapped against ${trackingType}` }],
        txnList: [],
        meta: { mode: "sandbox", endpoint: result.envelope.url },
      });
    }

    const txnList = docs.map((t) => ({
      agentId: t.agentId,
      amount: String(t.amountInfo?.amount || 0),
      billerId: t.billerId,
      billerName: t.billerName,
      txnDate: new Date(t.createdAt).toISOString(),
      txnReferenceId: t.txnRefId,
      txnStatus: t.txnStatus,
      mobile: t.customerInfo?.customerMobile || "",
      approvalRefNumber: t.approvalRefNumber || "AB123456",
      txnRespType: t.txnRespType || "FORWARD TYPE RESPONSE",
      custConvFee: String(t.amountInfo?.custConvFee || 0),
      respBillNumber: t.billerResponse?.billNumber || "NA",
      respBillPeriod: t.billerResponse?.billPeriod || "NA",
      respCustomerName: t.billerResponse?.customerName || "NA",
      respDueDate: t.billerResponse?.dueDate || "NA",
      payRequestId: t.requestId,
      inputList: t.inputParams || [],
    }));

    res.json({
      responseCode: "000",
      responseReason: "SUCCESS",
      statusRequestId: result.envelope.requestId,
      txnList,
      meta: {
        mode: "sandbox",
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// 5. COMPLAINT REGISTRATION API — Page 51 (ver=2.0)
// POST /api/bbps/complaints/register
export async function registerComplaint(req, res) {
  try {
    const cfg = getBbpsConfig();
    const {
      complaintType = "Transaction",
      participationType = "",
      agentId = "",
      billerId = "",
      txnRefId = "",
      mobileNo = "",
      fromDate = "",
      toDate = "",
      complaintDesc = "",
      servReason = "",
      complaintDisposition = "",
    } = req.body || {};

    const cleanTxnRef = String(txnRefId || "").trim();
    const cleanMobile = String(mobileNo || "").replace(/\D/g, "");
    const cleanFromDate = String(fromDate || "").trim();
    const cleanToDate = String(toDate || "").trim();
    const hasValidTxnRef =
      cleanTxnRef.length === 12 || cleanTxnRef.length === 20;
    const hasMobileDateRange =
      validateMobile(cleanMobile) && Boolean(cleanFromDate) && Boolean(cleanToDate);

    const errors = [];
    if (complaintType === "Transaction" && !hasValidTxnRef && !hasMobileDateRange) {
      errors.push({
        errorCode: "CM001",
        errorMessage:
          "Provide either a valid B-Connect Transaction ID (12 or 20 chars) or a 10-digit Mobile Number with From/To Date range.",
      });
    }
    if (complaintType === "Service") {
      if (!["AGENT", "BILLER"].includes(participationType)) {
        errors.push({ errorCode: "CM002", errorMessage: "participationType (AGENT or BILLER) is mandatory for Service complaints." });
      }
      if (participationType === "AGENT" && !validateAgentId(agentId)) {
        errors.push({ errorCode: "CM003", errorMessage: "20-char agentId is mandatory when participationType is AGENT." });
      }
      if (participationType === "BILLER" && !validateBillerId(billerId)) {
        errors.push({ errorCode: "CM004", errorMessage: "14-char billerId is mandatory when participationType is BILLER." });
      }
      if (!servReason.trim()) {
        errors.push({ errorCode: "CM005", errorMessage: "servReason is mandatory for Service complaints." });
      }
    }
    if (!complaintDesc.trim() || complaintDesc.length > 255) {
      errors.push({ errorCode: "CM006", errorMessage: "complaintDesc is mandatory (max 255 chars)." });
    }
    if (!complaintDisposition.trim()) {
      errors.push({ errorCode: "CM007", errorMessage: "complaintDisposition is mandatory." });
    }

    if (errors.length > 0) {
      return res.status(400).json({ responseCode: "001", responseReason: "FAILURE", errorInfo: errors });
    }

    let resolvedTxnRefId = cleanTxnRef;
    if (complaintType === "Transaction" && !hasValidTxnRef && hasMobileDateRange) {
      const start = new Date(`${cleanFromDate}T00:00:00.000Z`);
      const end = new Date(`${cleanToDate}T23:59:59.999Z`);
      const matchedTxn = await Transaction.findOne({
        txnRefId: { $exists: true, $ne: null },
        createdAt: { $gte: start, $lte: end },
        $or: [
          { "customerInfo.customerMobile": cleanMobile },
          { "inputParams.paramValue": cleanMobile },
        ],
      })
        .sort({ createdAt: -1 })
        .lean();
      if (matchedTxn?.txnRefId) {
        resolvedTxnRefId = matchedTxn.txnRefId;
      }
    }

    const requestPayload = {
      complaintType,
      ...(participationType ? { participationType } : {}),
      ...(agentId ? { agentId } : {}),
      ...(billerId ? { billerId } : {}),
      ...(resolvedTxnRefId ? { txnRefId: resolvedTxnRefId } : {}),
      ...(cleanMobile ? { mobileNo: cleanMobile } : {}),
      ...(cleanFromDate ? { fromDate: cleanFromDate } : {}),
      ...(cleanToDate ? { toDate: cleanToDate } : {}),
      complainDesc: complaintDesc.trim(),
      ...(servReason ? { servReason } : {}),
      complaintDisposition: complaintDisposition.trim(),
    };

    let notifyMobile = validateMobile(cleanMobile) ? cleanMobile : "";
    if (!notifyMobile && resolvedTxnRefId) {
      const txnForSms = await Transaction.findOne({ txnRefId: resolvedTxnRefId }).lean();
      const candidate = String(txnForSms?.customerInfo?.customerMobile || "").trim();
      if (validateMobile(candidate)) {
        notifyMobile = candidate;
      }
    }

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.complaintRegister.json,
      payload: requestPayload,
      ver: "2.0", // Explicitly ver=2.0 per Page 51!
    });

    if (result.live) {
      const liveComplaintId = result.data?.complaintId || "";
      const isOk =
        result.data?.responseCode === "000" ||
        result.data?.complaintResponseCode === "000";
      const sms =
        isOk && notifyMobile && liveComplaintId
          ? await sendComplaintRegisteredSms({
              mobile: notifyMobile,
              txnRefId: resolvedTxnRefId,
              complaintId: liveComplaintId,
            })
          : null;
      return res.json({
        ...result.data,
        ...(sms ? { sms } : {}),
        meta: { mode: "live", ver: "2.0", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const complaintId = generateComplaintId(cfg.instituteId);
    const saved = await Complaint.create({
      complaintId,
      requestId: result.envelope.requestId,
      txnRefId: resolvedTxnRefId,
      mobileNo: cleanMobile || notifyMobile,
      fromDate: cleanFromDate,
      toDate: cleanToDate,
      complaintType,
      participationType,
      agentId,
      billerId,
      complaintDesc: complaintDesc.trim(),
      servReason,
      complaintDisposition: complaintDisposition.trim(),
      complaintAssigned: "OU12",
      complaintStatus: "Assigned",
      complaintRemarks: "Registered with BBPCU and assigned to BOU OU12",
      mode: "sandbox",
    });

    const sms = notifyMobile
      ? await sendComplaintRegisteredSms({
          mobile: notifyMobile,
          txnRefId: resolvedTxnRefId,
          complaintId: saved.complaintId,
        })
      : null;

    res.json({
      responseCode: "000",
      responseReason: "SUCCESS",
      complaintId: saved.complaintId,
      complaintAssigned: saved.complaintAssigned,
      complaintStatus: saved.complaintStatus,
      txnRefId: saved.txnRefId,
      mobileNo: saved.mobileNo,
      fromDate: saved.fromDate,
      toDate: saved.toDate,
      complaintDesc: saved.complaintDesc,
      complaintDisposition: saved.complaintDisposition,
      ...(sms ? { sms } : {}),
      meta: {
        mode: "sandbox",
        ver: "2.0",
        requestId: result.envelope.requestId,
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// 6. COMPLAINT TRACKING API — Page 54 (ver=2.0)
// POST /api/bbps/complaints/track
export async function trackComplaint(req, res) {
  try {
    const { complaintType = "Transaction", complaintId } = req.body || {};
    const id = String(complaintId || "").trim();
    if (!id) {
      return res.status(400).json({
        responseCode: "001",
        responseReason: "FAILURE",
        errorInfo: [{ errorCode: "CT001", errorMessage: "complaintId is required." }],
      });
    }

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.complaintTrack.json,
      payload: { complaintType, complaintId: id },
      ver: "2.0", // Explicitly ver=2.0 per Page 54!
    });

    if (result.live) {
      return res.json({
        ...result.data,
        meta: { mode: "live", ver: "2.0", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const doc = await Complaint.findOne({ complaintId: id }).lean();
    if (!doc) {
      return res.json({
        complaintResponseCode: "200",
        complaintResponseReason: "FAILURE",
        errorInfo: [{ errorCode: "CT002", errorMessage: `No complaint found for ID ${id}` }],
        meta: { mode: "sandbox", ver: "2.0", endpoint: result.envelope.url },
      });
    }

    res.json({
      complaintAssigned: doc.complaintAssigned,
      complaintId: doc.complaintId,
      complaintStatus: doc.complaintStatus,
      responseCode: "000",
      responseReason: "SUCCESS",
      complaintResponseCode: "000",
      complaintResponseReason: "SUCCESS",
      complaintRemarks: doc.complaintRemarks,
      txnRefId: doc.txnRefId,
      complaintDisposition: doc.complaintDisposition,
      complaintDesc: doc.complaintDesc,
      createdAt: doc.createdAt,
      meta: {
        mode: "sandbox",
        ver: "2.0",
        requestId: result.envelope.requestId,
        endpoint: result.envelope.url,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// GET /api/bbps/complaints
export async function listComplaints(req, res) {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// 7. BILLER VALIDATION API — Page 58
// POST /api/bbps/bill-validate
export async function validateBiller(req, res) {
  try {
    const cfg = getBbpsConfig();
    const { agentId = cfg.agentId, billerId, inputParams = [] } = req.body || {};

    if (!validateAgentId(agentId)) {
      return res.status(400).json({
        responseCode: "200",
        responseReason: "Failure",
        complianceCode: "VE002",
        complianceReason: "Agent ID nomenclature invalid",
      });
    }
    if (!validateBillerId(billerId)) {
      return res.status(400).json({
        responseCode: "200",
        responseReason: "Failure",
        complianceCode: "VE005",
        complianceReason: "Biller ID nomenclature Invalid",
      });
    }
    if (!Array.isArray(inputParams) || inputParams.length === 0) {
      return res.status(400).json({
        responseCode: "200",
        responseReason: "Failure",
        complianceCode: "VE007",
        complianceReason: "Customer input parameter name required",
      });
    }

    const biller = await Biller.findOne({ billerId }).lean();
    for (const p of inputParams) {
      if (!p.paramName?.trim()) {
        return res.status(400).json({ responseCode: "200", responseReason: "Failure", complianceCode: "VE007", complianceReason: "Customer input parameter name required" });
      }
      if (!String(p.paramValue ?? "").trim()) {
        return res.status(400).json({ responseCode: "200", responseReason: "Failure", complianceCode: "VE008", complianceReason: "Customer input parameter value required" });
      }
      const spec = biller?.billerInputParams?.find((sp) => sp.paramName === p.paramName);
      if (spec) {
        const valStr = String(p.paramValue).trim();
        if (spec.minLength > 0 && valStr.length < spec.minLength) {
          return res.status(400).json({ responseCode: "200", responseReason: "Failure", complianceCode: "VE009", complianceReason: `${p.paramName}: Customer input parameter min length mismatch (min ${spec.minLength})` });
        }
        if (spec.maxLength > 0 && valStr.length > spec.maxLength) {
          return res.status(400).json({ responseCode: "200", responseReason: "Failure", complianceCode: "VE010", complianceReason: `${p.paramName}: Customer input parameter max length mismatch (max ${spec.maxLength})` });
        }
        if (spec.dataType === "NUMERIC" && !/^\d+$/.test(valStr)) {
          return res.status(400).json({ responseCode: "200", responseReason: "Failure", complianceCode: "VE011", complianceReason: `${p.paramName}: Customer input parameter data type mismatch (NUMERIC required)` });
        }
      }
    }

    const requestPayload = {
      agentId,
      billerId,
      inputParams: {
        input: inputParams.map((p) => ({
          paramName: p.paramName,
          paramValue: String(p.paramValue).trim(),
        })),
      },
    };

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.billValidation.json,
      payload: requestPayload,
      ver: "1.0",
    });

    if (result.live) {
      return res.json({
        ...result.data,
        meta: { mode: "live", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    // Simulate BVR001 failure if input value explicitly contains "INVALID"
    const hasInvalidTrigger = inputParams.some((p) => String(p.paramValue).toUpperCase().includes("INVALID"));
    if (hasInvalidTrigger) {
      return res.json({
        responseCode: "200",
        responseReason: "Failure",
        complianceCode: "BVR001",
        complianceReason: "Incorrect / invalid customer account",
        meta: { mode: "sandbox", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const plans = await Plan.find({ billerId, status: "ACTIVE" }).limit(3).lean();
    const billerPlanInfo = (plans.length ? plans : SANDBOX_PLANS.filter((p) => p.billerId === billerId).slice(0, 2)).map(
      (pl, idx) => ({
        planType: idx === 0 ? "RECOMMENDED" : "CURATED",
        planInfo: [
          { infoName: "Plan_Id", infoValue: pl.planId },
          { infoName: "Plan_Name", infoValue: `${pl.categoryType} - ${pl.categorySubType}` },
          { infoName: "Plan_Amount_In_Rupees", infoValue: String(pl.amountInRupees) },
        ],
      })
    );

    res.json({
      approvalRefNo: String(Math.floor(10000000 + Math.random() * 90000000)),
      responseCode: "000",
      responseReason: "Successful",
      complianceCode: "",
      complianceReason: "",
      additionalInfo: {
        info: inputParams.map((p) => ({
          infoName: p.paramName.replace(/\s+/g, "_"),
          infoValue: String(p.paramValue).trim(),
        })),
      },
      billerPlanResponseParam: { billerPlanInfo },
      meta: {
        mode: "sandbox",
        requestId: result.envelope.requestId,
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// 8. PLAN PULL API — Page 63
// POST /api/bbps/plans/pull
export async function pullPlans(req, res) {
  try {
    const { billerIds = [] } = req.body || {};
    const ids = (Array.isArray(billerIds) ? billerIds : [billerIds])
      .map((s) => String(s || "").trim())
      .filter(Boolean);

    if (ids.length === 0) {
      return res.status(400).json({
        responseCode: "200",
        errorInfo: [{ errorCode: "PP002", errorMessage: "At least one 14-char billerId is required." }],
      });
    }

    const invalid = ids.filter((id) => !validateBillerId(id));
    if (invalid.length > 0) {
      return res.status(400).json({
        responseCode: "200",
        errorInfo: [{ errorCode: "VE005", errorMessage: `Invalid Biller ID(s): ${invalid.join(", ")}` }],
      });
    }

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.planPull.json,
      payload: { billerId: ids },
      ver: "1.0",
    });

    if (result.live) {
      return res.json({
        ...result.data,
        meta: { mode: "live", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const upperIds = ids.map((i) => i.toUpperCase());
    const matched = SANDBOX_PLANS.filter((p) => upperIds.includes(p.billerId.toUpperCase()));

    if (matched.length === 0) {
      return res.json({
        responseCode: "200",
        responseReason: "Failure",
        planDetails: [],
        errorInfo: [{ errorCode: "PP005", errorMessage: "No Data found!" }],
        meta: { mode: "sandbox", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    await Promise.all(
      matched.map((pl) =>
        Plan.findOneAndUpdate(
          { billerId: pl.billerId, planId: pl.planId },
          pl,
          { upsert: true, new: true }
        )
      )
    );

    res.json({
      responseCode: "000",
      responseReason: "Successful",
      planDetails: matched,
      errorInfo: [],
      meta: {
        mode: "sandbox",
        requestId: result.envelope.requestId,
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// GET /api/bbps/plans
export async function listPlans(req, res) {
  try {
    const { billerId, status } = req.query;
    const filter = {};
    if (billerId && billerId !== "ALL") filter.billerId = billerId;
    if (status && status !== "ALL") filter.status = status;

    let plans = await Plan.find(filter).sort({ billerId: 1, amountInRupees: 1 }).lean();
    if (!billerId && !status && plans.length < SANDBOX_PLANS.length) {
      await Promise.all(
        SANDBOX_PLANS.map((pl) =>
          Plan.findOneAndUpdate(
            { billerId: pl.billerId, planId: pl.planId },
            pl,
            { upsert: true, new: true }
          )
        )
      );
      plans = await Plan.find().sort({ billerId: 1, amountInRupees: 1 }).lean();
    }
    res.json({ count: plans.length, plans });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// 9. CCF1 TAG CALCULATION — Page 71-72
// POST /api/bbps/ccf1/calculate
export async function calculateCCF1Handler(req, res) {
  try {
    const { amountInPaise, flatFee = 100, percentFee = 1.2, gstRate = 18 } = req.body || {};
    const amt = Number(amountInPaise);
    if (!Number.isFinite(amt) || amt <= 0) {
      return res.status(400).json({ error: "amountInPaise must be a positive number." });
    }
    const breakdown = calculateCCF1(amt, flatFee, percentFee, gstRate);
    res.json({
      ...breakdown,
      mandatoryCategories: CCF1_MANDATORY_CATEGORIES,
      amountInfoSnippet: {
        amount: String(Math.round(amt)),
        currency: "356",
        custConvFee: "0",
        CCF1: String(breakdown.finalCCF1Paise),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// 10. DEPOSIT ENQUIRY API — Page 76
// POST /api/bbps/deposit-enquiry
export async function enquireDeposit(req, res) {
  try {
    const cfg = getBbpsConfig();
    await ensureSeedDepositEntries(cfg);

    const {
      fromDate = "",
      toDate = "",
      transType = "",
      agents = [],
      transactionId = "",
      requestId = "",
    } = req.body || {};

    if (!transactionId && !requestId && (!fromDate || !toDate)) {
      return res.status(400).json({
        responseCode: "200",
        errorInfo: [{ errorCode: "AE001", errorMessage: "fromDate and toDate are mandatory when transactionId and requestId are empty." }],
      });
    }

    const requestPayload = {
      fromDate,
      toDate,
      transType,
      agents: (Array.isArray(agents) ? agents : []).filter(Boolean),
      transactionId,
      requestId,
    };

    const result = await sendBbpsRequest({
      endpointPath: BBPS_ENDPOINTS.depositEnquiry.json,
      payload: requestPayload,
      ver: "1.0",
    });

    if (result.live) {
      return res.json({
        ...result.data,
        meta: { mode: "live", requestId: result.envelope.requestId, endpoint: result.envelope.url },
      });
    }

    const allEntries = await DepositEntry.find().lean();
    const currentBalance = allEntries.reduce(
      (sum, e) => sum + (e.transType === "CR" ? e.amount : -e.amount),
      0
    );

    const filter = {};
    if (transType === "DR" || transType === "CR") filter.transType = transType;
    if (transactionId) filter.transactionId = transactionId.trim();
    if (requestId) filter.requestId = requestId.trim();
    if (requestPayload.agents.length > 0) filter.agentId = { $in: requestPayload.agents };

    let entries = await DepositEntry.find(filter).sort({ datetime: -1 }).lean();
    if (fromDate && toDate) {
      const startPrefix = fromDate.slice(0, 10);
      const endPrefix = toDate.slice(0, 10);
      entries = entries.filter((e) => {
        const d = String(e.datetime || "").slice(0, 10);
        return d >= startPrefix && d <= endPrefix;
      });
    }

    res.json({
      responseCode: "000",
      instituteId: cfg.instituteId,
      currentBalance: currentBalance.toFixed(2),
      currency: "INR",
      transaction: entries.map((e) => ({
        agentId: e.agentId,
        transactionId: e.transactionId,
        requestId: e.requestId,
        amount: Number(e.amount).toFixed(2),
        transType: e.transType,
        datetime: e.datetime,
        remarks: e.remarks || "",
      })),
      meta: {
        mode: "sandbox",
        requestId: result.envelope.requestId,
        endpoint: result.envelope.url,
        encRequestPreview: result.envelope.encRequestPreview,
      },
    });
  } catch (error) {
    res.status(500).json({ responseCode: "500", error: error.message });
  }
}

// 11. PUSH NOTIFICATION API (Webhook Receiver + Simulator) — Pages 79-80
// POST /api/bbps/push-notification
export async function receivePushNotification(req, res) {
  try {
    const cfg = getBbpsConfig();
    const body = req.body || {};

    let payload = body;
    let wasEncrypted = false;
    let encryptedPayload = "";

    const encField = body.enc_request || body.encRequest || (typeof body === "string" ? body : null);
    if (encField && typeof encField === "string") {
      wasEncrypted = true;
      encryptedPayload = encField;
      const decryptedStr = decryptAES128CBC(encField, cfg.workingKey, cfg.ivHex);
      payload = JSON.parse(decryptedStr);
    }

    const responseCode = String(payload.responseCode || "000");
    const responseReason = String(payload.responseReason || "Successful");
    const eventType =
      responseCode === "300" || responseReason.toLowerCase().includes("refund")
        ? "REFUND"
        : "PAYMENT_STATUS_UPDATE";

    let transactionUpdated = false;
    if (payload.txnRefId) {
      const nextStatus =
        eventType === "REFUND"
          ? "REFUNDED"
          : responseCode === "000"
          ? "SUCCESS"
          : "FAILURE";
      const updated = await Transaction.findOneAndUpdate(
        { txnRefId: payload.txnRefId },
        { txnStatus: nextStatus, responseCode, responseReason },
        { new: true }
      );
      if (updated) {
        transactionUpdated = true;
        if (eventType === "REFUND") {
          const refundAmt = Number(payload.RespAmount || payload.respAmount || updated.amountInfo?.amount || 0) / 100;
          await DepositEntry.findOneAndUpdate(
            { transactionId: `RFND-${payload.txnRefId}` },
            {
              instituteId: cfg.instituteId,
              agentId: updated.agentId,
              transactionId: `RFND-${payload.txnRefId}`,
              requestId: payload.requestId || updated.requestId,
              amount: +refundAmt.toFixed(2),
              transType: "CR",
              datetime: new Date().toISOString().replace("T", " ").slice(0, 19),
              remarks: `Push Refund Credit (${payload.txnRefId})`,
            },
            { upsert: true }
          );
        }
      }
    }

    const saved = await PushNotification.create({
      eventType,
      responseCode,
      responseReason,
      txnRefId: payload.txnRefId || "",
      requestId: payload.requestId || "",
      approvalRefNumber: payload.approvalRefNumber || "",
      txnRespType: payload.txnRespType || "FORWARD TYPE RESPONSE",
      respAmount: String(payload.RespAmount || payload.respAmount || "0"),
      custConvFee: String(payload.CustConvFee || payload.custConvFee || "0"),
      respCustomerName: payload.RespCustomerName || payload.respCustomerName || "",
      respBillNumber: payload.RespBillNumber || payload.respBillNumber || "",
      respBillDate: payload.RespBillDate || payload.respBillDate || "",
      respDueDate: payload.RespDueDate || payload.respDueDate || "",
      wasEncrypted,
      encryptedPayload: encryptedPayload ? `${encryptedPayload.slice(0, 64)}...` : "",
      rawPayload: payload,
      sourceIp: req.ip || "",
      transactionUpdated,
    });

    res.json({
      acknowledged: true,
      id: saved._id,
      eventType: saved.eventType,
      wasEncrypted,
      transactionUpdated,
      payload,
    });
  } catch (error) {
    res.status(400).json({ acknowledged: false, error: error.message });
  }
}

// POST /api/bbps/push-notifications/simulate
export async function simulatePushNotification(req, res) {
  try {
    const cfg = getBbpsConfig();
    const {
      type = "REFUND",
      txnRefId = generateTxnRefId(cfg.instituteId),
      respAmount = "20000",
      customerName = "John Doe",
      useEncryption = true,
    } = req.body || {};

    const samplePayload =
      type === "REFUND"
        ? {
            responseCode: "300",
            responseReason: "Refund",
            txnRefId,
            txnRespType: "FORWARD TYPE RESPONSE",
            RespAmount: String(respAmount),
            RespBillDate: new Date().toISOString().slice(0, 10),
            RespBillNumber: `RF${Date.now().toString().slice(-6)}`,
            RespBillPeriod: "Monthly",
            CustConvFee: "0",
            RespCustomerName: customerName,
            RespDueDate: new Date().toISOString().slice(0, 10),
            approvalRefNumber: String(Math.floor(1000000000 + Math.random() * 8999999999)),
            requestId: generateRequestId(),
          }
        : {
            responseCode: type === "FAILURE" ? "001" : "000",
            responseReason: type === "FAILURE" ? "Failure" : "Successful",
            txnRefId,
            txnRespType: "FORWARD TYPE RESPONSE",
            RespAmount: String(respAmount),
            RespBillDate: new Date().toISOString().slice(0, 10),
            RespBillNumber: `AW${Date.now().toString().slice(-6)}`,
            RespBillPeriod: "Monthly",
            CustConvFee: "0",
            RespCustomerName: customerName,
            RespDueDate: new Date().toISOString().slice(0, 10),
            approvalRefNumber: "AB123456",
            requestId: generateRequestId(),
          };

    req.body = useEncryption
      ? { enc_request: encryptAES128CBC(JSON.stringify(samplePayload), cfg.workingKey, cfg.ivHex) }
      : samplePayload;

    return receivePushNotification(req, res);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// GET /api/bbps/push-notifications
export async function listPushNotifications(req, res) {
  try {
    const notifications = await PushNotification.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ count: notifications.length, notifications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// POST /api/bbps/operator-lookup & GET /api/bbps/operator-lookup/:mobile
export async function lookupMobileOperator(req, res) {
  try {
    const mobile = String(req.body?.mobile || req.params?.mobile || "").trim();
    if (!validateMobile(mobile)) {
      return res.status(400).json({
        found: false,
        error: "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
      });
    }

    // 1. Check external live MNP/HLR provider if configured in .env
    const external = await lookupOperatorExternal(mobile);
    if (external) {
      const biller = await Biller.findOne({ billerId: external.billerId }).lean();
      return res.json({ found: true, mobile, ...external, biller });
    }

    // 2. Check recent successful Mobile Prepaid recharge history (accurate for MNP-ported numbers)
    const prevTxn = await Transaction.findOne({
      billerCategory: "Mobile Prepaid",
      txnStatus: "SUCCESS",
      $or: [
        { "inputParams.paramValue": mobile },
        { "customerInfo.customerMobile": mobile },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    if (prevTxn) {
      const biller = await Biller.findOne({ billerId: prevTxn.billerId }).lean();
      const prevCircle =
        prevTxn.inputParams?.find((p) =>
          ["location", "circle"].includes(String(p.paramName || "").toLowerCase())
        )?.paramValue || "Maharashtra";

      if (biller) {
        return res.json({
          found: true,
          mobile,
          billerId: biller.billerId,
          operator: biller.billerAliasName || biller.billerName,
          circle: prevCircle,
          confidence: "history",
          source: "recharge_history",
          biller,
        });
      }
    }

    // 3. Call live India API (https://api.dharun.dev/v1/phone/{mobile}) — free, no key needed
    const live = await lookupOperatorDharun(mobile);
    if (live) {
      const biller = await Biller.findOne({ billerId: live.billerId }).lean();
      return res.json({ found: true, mobile, ...live, biller });
    }

    // 4. Offline fallback only if external API is unreachable
    const detected = detectOperatorFallback(mobile);
    const biller = await Biller.findOne({ billerId: detected.billerId }).lean();
    res.json({
      found: true,
      mobile,
      ...detected,
      biller,
    });
  } catch (error) {
    res.status(500).json({ found: false, error: error.message });
  }
}
