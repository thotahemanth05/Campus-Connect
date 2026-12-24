
const crypto = require('crypto');

// Check whether demo payment mode is enabled
const isDemoMode = () => {
  return process.env.PAYMENT_MODE === 'demo';
};

// Create a simulated payment order
const createDemoOrder = (amount, currency = 'INR') => {
  if (!isDemoMode()) {
    throw new Error('Demo payment mode is disabled');
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Invalid payment amount');
  }

  return {
    id: `demo_order_${crypto.randomUUID()}`,
    amount: Math.round(amount * 100),
    currency,
    status: 'created',
    mode: 'demo'
  };
};

// Generate a simulated transaction ID
const generateDemoPaymentId = () => {
  if (!isDemoMode()) {
    throw new Error('Demo payment mode is disabled');
  }

  return `demo_pay_${crypto.randomUUID()}`;
};

// Identify demo payment orders
const isDemoOrder = (orderId) => {
  return (
    typeof orderId === 'string' &&
    orderId.startsWith('demo_order_')
  );
};

module.exports = {
  isDemoMode,
  createDemoOrder,
  generateDemoPaymentId,
  isDemoOrder
};
