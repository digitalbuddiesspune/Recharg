const FAST2SMS_ENDPOINT = "https://www.fast2sms.com/dev/bulkV2";
const FAST2SMS_TIMEOUT_MS = 8000;

/**
 * Normalizes an Indian mobile number to 10 digits for Fast2SMS.
 */
function normalizeIndianMobile(mobile) {
  const digits = String(mobile || "").replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits;
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  return "";
}

/**
 * Formats an IST timestamp for NPCI Bharat Connect SMS messages.
 */
export function formatIstSmsDateTime(date = new Date()) {
  try {
    return new Date(date).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return new Date(date).toISOString().replace("T", " ").slice(0, 19);
  }
}

/**
 * Builds the exact NPCI / Bharat Connect Payment Successful SMS text.
 */
export function buildPaymentSuccessSmsText({
  amountText,
  billerName,
  consumerNo,
  txnRefId,
  dateTime,
  paymentChannel,
}) {
  return (
    `Thank you for payment of ${amountText} against ${billerName}, ` +
    `Consumer no ${consumerNo}, B-connect Txn ID ${txnRefId} on ${dateTime} vide ${paymentChannel}.`
  );
}

/**
 * Builds the exact NPCI / Bharat Connect Complaint Registration SMS text.
 */
export function buildComplaintRegisteredSmsText({ txnRefId, complaintId }) {
  return (
    `Your Complaint has been registered successfully for B-connect Txn ID ${txnRefId || "NA"}. ` +
    `Your Complaint ID is ${complaintId}. You can track status of your complaint using your Complaint ID.`
  );
}

/**
 * Sends an SMS via Fast2SMS Quick SMS route (`route: "q"`, no DLT required).
 * Never throws so SMS failures never interrupt BBPS transaction responses.
 */
export async function sendFast2Sms({ mobile, message }) {
  const cleanMobile = normalizeIndianMobile(mobile);
  if (!cleanMobile) {
    return {
      sent: false,
      skipped: true,
      provider: "fast2sms",
      reason: "Valid 10-digit Indian mobile number is missing.",
    };
  }

  const apiKey = (process.env.FAST2SMS_API_KEY || "").trim();
  if (!apiKey) {
    return {
      sent: false,
      skipped: true,
      provider: "fast2sms",
      mobile: cleanMobile,
      reason: "FAST2SMS_API_KEY is not configured in backend .env.",
      preview: message,
    };
  }

  const payload = {
    route: "q",
    message,
    numbers: cleanMobile,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FAST2SMS_TIMEOUT_MS);

  try {
    const resp = await fetch(FAST2SMS_ENDPOINT, {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await resp.json().catch(() => ({}));
    const ok = resp.ok && data?.return === true;
    return {
      sent: ok,
      provider: "fast2sms",
      route: "q",
      mobile: cleanMobile,
      requestId: data?.request_id || null,
      statusMessage: Array.isArray(data?.message)
        ? data.message.join(", ")
        : data?.message || (ok ? "SMS sent successfully" : `HTTP ${resp.status}`),
    };
  } catch (err) {
    return {
      sent: false,
      provider: "fast2sms",
      route: "q",
      mobile: cleanMobile,
      reason: err?.name === "AbortError" ? "Fast2SMS request timed out" : err?.message || "SMS failed",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendPaymentSuccessSms({
  mobile,
  amountPaise,
  billerName,
  consumerNo,
  txnRefId,
  paymentChannel = "INT",
  date = new Date(),
}) {
  const rupees = Number(amountPaise || 0) / 100;
  const amountText = `Rs.${rupees.toFixed(2)}`;
  const dateTime = formatIstSmsDateTime(date);
  const safeBiller = String(billerName || "BBPS Biller").trim();
  const safeConsumer = String(consumerNo || mobile || "NA").trim();
  const safeTxn = String(txnRefId || "NA").trim();
  const safeChannel = String(paymentChannel || "INT").trim();

  const message = buildPaymentSuccessSmsText({
    amountText,
    billerName: safeBiller,
    consumerNo: safeConsumer,
    txnRefId: safeTxn,
    dateTime,
    paymentChannel: safeChannel,
  });

  return sendFast2Sms({ mobile, message });
}

export async function sendComplaintRegisteredSms({
  mobile,
  txnRefId,
  complaintId,
}) {
  const message = buildComplaintRegisteredSmsText({
    txnRefId: String(txnRefId || "NA").trim(),
    complaintId: String(complaintId || "").trim(),
  });

  return sendFast2Sms({ mobile, message });
}

export async function sendTxnOtpSms({ mobile, otp }) {
  const message = `Your Recharg B-Connect Transaction Search OTP is ${otp}. Valid for 5 minutes.`;
  return sendFast2Sms({ mobile, message });
}
