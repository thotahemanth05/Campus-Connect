const Razorpay = require('razorpay');
const crypto = require('crypto');

// ============================
// CONFIGURATION
// ============================

const isProduction = () =>
  process.env.NODE_ENV === 'production' ||
  process.env.VERCEL === '1';

const isDemoMode = () =>
  process.env.PAYMENT_MODE === 'demo';

const getTicketSecret = () => {
  const secret = process.env.TICKET_SECRET;

  if (isProduction()) {
    if (
      !secret ||
      secret.length < 32 ||
      secret === 'ticket-secret-key'
    ) {
      throw new Error('Secure TICKET_SECRET is required');
    }
  }

  return secret || 'ticket-secret-key';
};

// ============================
// SIGNATURE COMPARISON
// ============================

const compareSignatures = (expected, received) => {
  if (
    typeof expected !== 'string' ||
    typeof received !== 'string' ||
    !/^[a-fA-F0-9]{64}$/.test(expected) ||
    !/^[a-fA-F0-9]{64}$/.test(received)
  ) {
    return false;
  }

  const expectedBuffer = Buffer.from(expected, 'hex');
  const receivedBuffer = Buffer.from(received, 'hex');

  return crypto.timingSafeEqual(
    expectedBuffer,
    receivedBuffer
  );
};

// ============================
// RAZORPAY INITIALIZATION
// ============================

const getRazorpayInstance = () => {
  if (isDemoMode()) {
    return null;
  }

  const keyId = process.env.RZP_KEY_ID;
  const keySecret = process.env.RZP_KEY_SECRET;

  if (!keyId || !keySecret) {
    return null;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
};

// ============================
// CREATE ORDER
// ============================

const createOrder = async (
  amount,
  currency = 'INR',
  receipt,
  notes = {}
) => {
  const razorpay = getRazorpayInstance();

  if (!razorpay) {
    throw new Error('Razorpay is unavailable');
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Invalid payment amount');
  }

  try {
    return await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt,
      notes,
      payment_capture: 1
    });
  } catch (error) {
    console.error('Razorpay order creation failed');
    throw error;
  }
};

// ============================
// PAYMENT SIGNATURE
// ============================

const verifyPaymentSignature = (
  orderId,
  paymentId,
  signature
) => {
  if (isDemoMode()) {
    return false;
  }

  const keySecret = process.env.RZP_KEY_SECRET;

  if (
    !keySecret ||
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    !orderId ||
    !paymentId
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return compareSignatures(
    expectedSignature,
    signature
  );
};

// ============================
// WEBHOOK SIGNATURE
// ============================

const verifyWebhookSignature = (body, signature) => {
  if (isDemoMode()) {
    return false;
  }

  const webhookSecret = process.env.RZP_WEBHOOK_SECRET;

  if (
    !webhookSecret ||
    (!Buffer.isBuffer(body) && typeof body !== 'string')
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(body)
    .digest('hex');

  return compareSignatures(
    expectedSignature,
    signature
  );
};

// ============================
// FETCH PAYMENT
// ============================

const fetchPayment = async (paymentId) => {
  const razorpay = getRazorpayInstance();

  if (!razorpay) {
    throw new Error('Razorpay is unavailable');
  }

  try {
    return await razorpay.payments.fetch(paymentId);
  } catch (error) {
    console.error('Razorpay payment fetch failed');
    throw error;
  }
};

// ============================
// PROCESS REFUND
// ============================

const processRefund = async (paymentId, amount = null) => {
  const razorpay = getRazorpayInstance();

  if (!razorpay) {
    throw new Error('Razorpay is unavailable');
  }

  const options = {};

  if (amount !== null) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Invalid refund amount');
    }

    options.amount = Math.round(amount * 100);
  }

  try {
    return await razorpay.payments.refund(
      paymentId,
      options
    );
  } catch (error) {
    console.error('Razorpay refund failed');
    throw error;
  }
};

// ============================
// GENERATE QR TICKET
// ============================

const generateTicketQRData = (
  ticketId,
  registrationId,
  eventId
) => {
  const data = JSON.stringify({
    ticketId,
    registrationId,
    eventId,
    timestamp: Date.now()
  });

  const signature = crypto
    .createHmac('sha256', getTicketSecret())
    .update(data)
    .digest('hex');

  return {
    data,
    signature
  };
};

// ============================
// VERIFY QR TICKET
// ============================

const verifyTicketQRData = (data, signature) => {
  if (
    typeof data !== 'string' ||
    typeof signature !== 'string' ||
    !/^[a-fA-F0-9]{64}$/.test(signature)
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', getTicketSecret())
    .update(data)
    .digest('hex');

  return compareSignatures(
    expectedSignature,
    signature
  );
};

// ============================
// EXPORTS
// ============================

module.exports = {
  getRazorpayInstance,
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  fetchPayment,
  processRefund,
  generateTicketQRData,
  verifyTicketQRData
};