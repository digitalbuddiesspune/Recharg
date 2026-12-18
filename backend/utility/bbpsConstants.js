export const BBPS_ENDPOINTS = {
  billerInfo: {
    name: "Biller Info API (MDM)",
    xml: "/billpay/extMdmCntrl/mdmRequestNew/xml",
    json: "/billpay/extMdmCntrl/mdmRequestNew/json",
    ver: "1.0",
    page: 11,
  },
  billFetch: {
    name: "Bill Fetch API",
    xml: "/billpay/extBillCntrl/billFetchRequest/xml",
    json: "/billpay/extBillCntrl/billFetchRequest/json",
    ver: "1.0",
    page: 22,
  },
  billPayment: {
    name: "Bill Payment API",
    xml: "/billpay/extBillPayCntrl/billPayRequest/xml",
    json: "/billpay/extBillPayCntrl/billPayRequest/json",
    ver: "1.0",
    page: 32,
  },
  transactionStatus: {
    name: "Transaction Status API",
    xml: "/billpay/transactionStatus/fetchInfo/xml",
    json: "/billpay/transactionstatus/fetchinfo/json",
    ver: "1.0",
    page: 46,
  },
  complaintRegister: {
    name: "Complaint Registration API",
    xml: "/billpay/extComplaints/register/xml",
    json: "/billpay/extComplaints/register/json",
    ver: "2.0",
    page: 51,
  },
  complaintTrack: {
    name: "Complaint Tracking API",
    xml: "/billpay/extComplaints/track/xml",
    json: "/billpay/extComplaints/track/json",
    ver: "2.0",
    page: 54,
  },
  billValidation: {
    name: "Biller Validation API",
    xml: "/billpay/extBillValCntrl/billValidationRequest/xml",
    json: "/billpay/extBillValCntrl/billValidationRequest/json",
    ver: "1.0",
    page: 58,
  },
  planPull: {
    name: "Plan Pull API",
    xml: "/billpay/extPlanMDM/planMdmRequest/xml",
    json: "/billpay/extPlanMDM/planMdmRequest/json",
    ver: "1.0",
    page: 63,
  },
  depositEnquiry: {
    name: "Deposit Enquiry API",
    xml: "/billpay/enquireDeposit/fetchDetails/xml",
    json: "/billpay/enquireDeposit/fetchDetails/json",
    ver: "1.0",
    page: 76,
  },
  pushNotification: {
    name: "Push Notification API (Webhook)",
    xml: "/api/bbps/push-notification",
    json: "/api/bbps/push-notification",
    ver: "1.0",
    page: 79,
  },
};

export const PAYMENT_CHANNELS = ["INT", "INB", "MOB", "MBB", "ATM", "BNK", "KSK", "AGT", "BSC"];

export const INIT_CHANNELS = [
  "INT",
  "MOB",
  "AGT",
  "INTB",
  "MOBB",
  "POS",
  "ATM",
  "BNKBRNCH",
  "BSC",
  "KIOSK",
  "MPOS",
];

// Pages 9-10: B2B & B2C Payment Channel vs Payment Mode Support Matrix
export const CHANNEL_PAYMENT_MATRIX = [
  { mode: "Cash", active: true, channels: { INT: false, INB: false, MOB: false, MBB: false, ATM: false, BNK: true, KSK: true, AGT: true, BSC: true } },
  { mode: "Internet Banking", active: true, channels: { INT: true, INB: true, MOB: true, MBB: true, ATM: true, BNK: false, KSK: false, AGT: false, BSC: false } },
  { mode: "Credit Card", active: true, channels: { INT: true, INB: true, MOB: true, MBB: true, ATM: true, BNK: true, KSK: true, AGT: false, BSC: true } },
  { mode: "Debit Card", active: true, channels: { INT: true, INB: true, MOB: true, MBB: true, ATM: true, BNK: true, KSK: true, AGT: false, BSC: true } },
  { mode: "Prepaid Card", active: true, channels: { INT: true, INB: true, MOB: true, MBB: true, ATM: true, BNK: true, KSK: true, AGT: false, BSC: true } },
  { mode: "IMPS", active: false, note: "Inactive per NPCI guidelines", channels: { INT: false, INB: true, MOB: false, MBB: true, ATM: false, BNK: true, KSK: false, AGT: false, BSC: true } },
  { mode: "NEFT", active: false, note: "Inactive per NPCI guidelines", channels: { INT: false, INB: true, MOB: false, MBB: true, ATM: true, BNK: true, KSK: false, AGT: false, BSC: true } },
  { mode: "UPI", active: true, channels: { INT: true, INB: true, MOB: true, MBB: true, ATM: false, BNK: true, KSK: false, AGT: false, BSC: true } },
  { mode: "Wallet", active: true, channels: { INT: true, INB: true, MOB: true, MBB: true, ATM: false, BNK: true, KSK: true, AGT: false, BSC: true } },
  { mode: "AEPS", active: true, channels: { INT: false, INB: false, MOB: false, MBB: false, ATM: false, BNK: true, KSK: false, AGT: false, BSC: true } },
  { mode: "Account Transfer", active: true, channels: { INT: false, INB: false, MOB: false, MBB: false, ATM: false, BNK: true, KSK: false, AGT: false, BSC: false } },
  { mode: "Bharat QR", active: true, channels: { INT: false, INB: false, MOB: true, MBB: true, ATM: false, BNK: true, KSK: false, AGT: false, BSC: true } },
  { mode: "USSD", active: true, channels: { INT: false, INB: false, MOB: true, MBB: true, ATM: false, BNK: false, KSK: false, AGT: false, BSC: false } },
];

// Page 23: Remitter Info Payment Account Info formats
export const REMITTER_ACCOUNT_INFO_GUIDE = {
  Cash: { format: "Cash Payment", sample: "Cash Payment" },
  "Internet Banking": { format: "IFSC|AccountNo or txnReferenceId|txnReferenceId", sample: "HDFC0002255|12345678" },
  "Debit Card": { format: "Last 4 digits|Card Issuer or txnReferenceId|txnReferenceId", sample: "4049|ICICI" },
  "Credit Card": { format: "Last 4 digits|Card Issuer or txnReferenceId|txnReferenceId", sample: "1870|HDFC" },
  UPI: { format: "Valid VPA (must contain @)", sample: "customer@upi" },
  Wallet: { format: "WalletName|MobileNo", sample: "Paytm|9987896568" },
  AEPS: { format: "Last 4 digits of Aadhaar|IIN", sample: "8080|123456" },
  "Bharat QR": { format: "Valid VPA (must contain @)", sample: "merchant@upi" },
  USSD: { format: "USSD Payment", sample: "USSD Payment" },
  "Prepaid Card": { format: "Last 4 digits|Card Issuer", sample: "4512|AXIS" },
  "Account Transfer": { format: "IFSC|AccountNo", sample: "SBIN0000001|000000000001" },
};

// Page 23: Restricted payment modes
export const CREDIT_LOAN_DISABLED_MODES = ["Credit Card", "Wallet", "Prepaid Card"];
export const INT_MOB_AGT_DISABLED_MODES = ["Internet Banking", "NEFT", "IMPS"];

// Page 57: Official Complaint Dispositions
export const COMPLAINT_DISPOSITIONS = [
  {
    code: "D11",
    name: "Transaction Successful, Amount Debited but services not received",
    parent: "Service not received / disconnected / stopped / surcharge",
  },
  {
    code: "D12",
    name: "Transaction Successful, Amount Debited but Service Disconnected or Service Stopped",
    parent: "Service not received / disconnected / stopped / surcharge",
  },
  {
    code: "D13",
    name: "Transaction Successful, Amount Debited but Late Payment Surcharge Charges add in next bill",
    parent: "Service not received / disconnected / stopped / surcharge",
  },
  {
    code: "D21",
    name: "Erroneously paid in wrong account",
    parent: "Wrong account / duplicate / wrong amount",
  },
  {
    code: "D22",
    name: "Duplicate Payment",
    parent: "Wrong account / duplicate / wrong amount",
  },
  {
    code: "D23",
    name: "Erroneously paid the wrong amount",
    parent: "Wrong account / duplicate / wrong amount",
  },
  {
    code: "D31",
    name: "Payment information not received from Biller or Delay in receiving payment information from the Biller",
    parent: "Delay / missing payment info from Biller",
  },
  {
    code: "D32",
    name: "Bill Paid but Amount not adjusted or still showing due amount",
    parent: "Delay / missing payment info from Biller",
  },
];

// Pages 56-57: CMS Cooling Period in hours by Bharat Connect Category
export const CMS_COOLING_PERIODS = {
  Fastag: 0,
  DTH: 0,
  "Mobile Prepaid": 0,
  "Housing Society": 24,
  "Motor Insurance": 24,
  "Municipal taxes": 24,
  "Health Insurance": 24,
  Gas: 24,
  Electricity: 24,
  "Broadband Postpaid": 24,
  Water: 24,
  "Mobile Postpaid": 24,
  "Landline Postpaid": 24,
  "Life Insurance": 24,
  "Loan Repayment": 24,
  "Education Fees": 24,
  "Cable TV": 24,
  Insurance: 24,
  Hospital: 24,
  "Municipal Services": 24,
  Subscription: 24,
  "Hospital & Pathology": 24,
  "Clubs & Associations": 24,
  "Credit Card": 24,
  "Symmetric Deposit Plan": 24,
  Datacard: 24,
  Metro: 24,
  Rental: 24,
  "Recurring Deposit": 24,
  B2B: 24,
  "NCMC Recharge": 24,
  Donation: 24,
  "Metro Recharge": 24,
  "LPG Gas": 24,
  "Agent Collection": 24,
  "Clubs and Associations": 24,
  eChallan: 24,
  "EV Recharge": 0,
  "Fleet Card Recharge": 0,
  Forex: 24,
  "Municipal Taxes": 24,
  "Prepaid Meter": 0,
  "National Pension System": 24,
};

// Page 61: Bill Validation Error Codes
export const VALIDATION_ERROR_CODES = [
  { code: "BVR001", source: "NPCI", reason: "Incorrect / invalid customer account" },
  { code: "BVR002", source: "NPCI", reason: "Invalid combination of customer parameters" },
  { code: "BVR003", source: "NPCI", reason: "Recharge amount does not exist for Biller" },
  { code: "VE001", source: "BillAvenue", reason: "Agent ID required" },
  { code: "VE002", source: "BillAvenue", reason: "Agent ID nomenclature invalid" },
  { code: "VE003", source: "BillAvenue", reason: "Agent ID invalid" },
  { code: "VE004", source: "BillAvenue", reason: "Biller ID required" },
  { code: "VE005", source: "BillAvenue", reason: "Biller ID nomenclature Invalid" },
  { code: "VE006", source: "BillAvenue", reason: "Biller ID invalid" },
  { code: "VE007", source: "BillAvenue", reason: "Customer input parameter name required" },
  { code: "VE008", source: "BillAvenue", reason: "Customer input parameter value required" },
  { code: "VE009", source: "BillAvenue", reason: "Customer input parameter min length mismatch" },
  { code: "VE010", source: "BillAvenue", reason: "Customer input parameter max length mismatch" },
  { code: "VE011", source: "BillAvenue", reason: "Customer input parameter data type mismatch" },
  { code: "VE012", source: "BillAvenue", reason: "Customer input parameter mismatch" },
  { code: "VE013", source: "BillAvenue", reason: "Duplicate Request ID" },
];

// Page 71: Categories where <CCF1> is mandatory
export const CCF1_MANDATORY_CATEGORIES = [
  "NCMC Recharge",
  "Prepaid Meter",
  "National Pension System",
];
