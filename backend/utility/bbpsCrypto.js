import crypto from "crypto";

const DEFAULT_IV_HEX = "000102030405060708090a0b0c0d0e0f";
const ALPHANUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * Generates a BBPS 35-character unique Request ID (Page 7):
 * <27 random alphanumeric characters><YDDDhhmm>
 * Y   = last digit of current year
 * DDD = 3-digit day of year (001-366)
 * hh  = 24-hour (00-23)
 * mm  = minutes (00-59)
 */
export function generateRequestId() {
  const bytes = crypto.randomBytes(27);
  let prefix = "";
  for (let i = 0; i < 27; i++) {
    prefix += ALPHANUM[bytes[i] % ALPHANUM.length];
  }

  const now = new Date();
  const y = String(now.getFullYear()).slice(-1);
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diffMs = now - startOfYear;
  const dayOfYear = Math.floor(diffMs / 86400000);
  const ddd = String(dayOfYear).padStart(3, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");

  return `${prefix}${y}${ddd}${hh}${mm}`;
}

/**
 * Generates a realistic 20-character BBPS txnRefId (e.g. CC015135BAAE00044817)
 */
export function generateTxnRefId(instituteId = "CC01") {
  const prefix = String(instituteId || "CC01").slice(0, 4).toUpperCase().padEnd(4, "0");
  const now = new Date();
  const y = String(now.getFullYear()).slice(-1);
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const ddd = String(Math.floor((now - startOfYear) / 86400000)).padStart(3, "0");
  const rand = crypto.randomInt(10000000, 99999999);
  return `${prefix}${y}${ddd}BAAE${rand}`;
}

/**
 * Generates a 15-character BBPS complaintId (e.g. CC01FDB0334EB11)
 */
export function generateComplaintId(instituteId = "CC01") {
  const prefix = String(instituteId || "CC01").slice(0, 4).toUpperCase().padEnd(4, "0");
  const randHex = crypto.randomBytes(6).toString("hex").toUpperCase().slice(0, 11);
  return `${prefix}${randHex}`;
}

/**
 * AES-128-CBC with PKCS5/PKCS7 padding (Page 7)
 * Key is derived from MD5 digest of BillAvenue workingKey (16 bytes = 128-bit).
 */
export function encryptAES128CBC(plainText, workingKey, ivHex = DEFAULT_IV_HEX) {
  const key = crypto.createHash("md5").update(workingKey || "SANDBOX_WORKING_KEY_128", "utf8").digest();
  const iv = Buffer.from(ivHex || DEFAULT_IV_HEX, "hex");
  const cipher = crypto.createCipheriv("aes-128-cbc", key, iv);
  let encrypted = cipher.update(String(plainText), "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

export function decryptAES128CBC(cipherHex, workingKey, ivHex = DEFAULT_IV_HEX) {
  const key = crypto.createHash("md5").update(workingKey || "SANDBOX_WORKING_KEY_128", "utf8").digest();
  const iv = Buffer.from(ivHex || DEFAULT_IV_HEX, "hex");
  const decipher = crypto.createDecipheriv("aes-128-cbc", key, iv);
  let decrypted = decipher.update(String(cipherHex).trim(), "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

/**
 * Exact NBBL CCF1 calculation from Page 72:
 * baseCCF1 = (amountInPaise * percentFee / 100) + flatFeePaise
 * gst = baseCCF1 * 18 / 100
 * finalCCF1 = Math.floor(baseCCF1 + gst)
 */
export function calculateCCF1(amountInPaise, flatFeePaise = 0, percentFee = 0, gstRate = 18) {
  const amount = Number(amountInPaise) || 0;
  const flat = Number(flatFeePaise) || 0;
  const pct = Number(percentFee) || 0;
  const gstPct = Number(gstRate) || 18;

  const percentComponent = (amount * pct) / 100;
  const baseCCF1 = percentComponent + flat;
  const gstAmount = (baseCCF1 * gstPct) / 100;
  const rawTotal = baseCCF1 + gstAmount;
  const finalCCF1Paise = Math.floor(rawTotal);

  return {
    amountInPaise: amount,
    amountInRupees: +(amount / 100).toFixed(2),
    flatFeePaise: flat,
    percentFee: pct,
    percentComponentPaise: +percentComponent.toFixed(4),
    baseCCF1Paise: +baseCCF1.toFixed(4),
    gstRate: gstPct,
    gstAmountPaise: +gstAmount.toFixed(4),
    rawTotalPaise: +rawTotal.toFixed(4),
    finalCCF1Paise,
    finalCCF1Rupees: +(finalCCF1Paise / 100).toFixed(2),
    totalPayablePaise: amount + finalCCF1Paise,
    totalPayableRupees: +((amount + finalCCF1Paise) / 100).toFixed(2),
  };
}

// Spec validations from Pages 11, 23, 25-26, 35-39, 45
export function validateBillerId(id) {
  return typeof id === "string" && /^[A-Za-z0-9]{14}$/.test(id.trim());
}

export function validateAgentId(id) {
  return typeof id === "string" && /^[A-Za-z0-9_@./#&+-]{20}$/.test(id.trim());
}

export function validateMobile(mobile) {
  return /^[6-9]\d{9}$/.test(String(mobile || "").trim());
}

export function validatePan(pan) {
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(String(pan || "").trim());
}

export function validatePaymentAccountInfo(paymentMode, value) {
  const v = String(value || "").trim();
  if (!v) return { valid: false, message: "Payment Account Info is mandatory for all transactions." };
  if ((paymentMode === "UPI" || paymentMode === "Bharat QR") && !v.includes("@")) {
    return { valid: false, message: "For UPI / Bharat QR, VPA must contain the '@' symbol." };
  }
  return { valid: true };
}
