const PAYMENT_METHODS = {
  paypal: {
    name: "PayPal",
    setupVar: "VITE_PAYPAL_ME_HANDLE"
  },
  cash_app: {
    name: "Cash App",
    setupVar: "VITE_CASHAPP_CASHTAG"
  },
  venmo: {
    name: "Venmo",
    setupVar: "VITE_VENMO_HANDLE"
  },
  apple_pay: {
    name: "Apple Pay",
    setupVar: "VITE_APPLE_PAY_CHECKOUT_URL"
  }
};

const normalizeHandle = (value) => {
  if (!value) return "";
  return value.toString().trim();
};

const normalizePayPalHandle = (value) => {
  const trimmed = normalizeHandle(value);
  return trimmed
    .replace(/^https?:\/\/(www\.)?paypal\.me\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");
};

const normalizeCashAppHandle = (value) => {
  const trimmed = normalizeHandle(value);
  return trimmed.replace(/^https?:\/\/cash\.app\/\$/i, "").replace(/^\$/, "");
};

const normalizeVenmoHandle = (value) => {
  const trimmed = normalizeHandle(value);
  return trimmed
    .replace(/^https?:\/\/(account\.)?venmo\.com\/u\//i, "")
    .replace(/^@/, "");
};

const toUsdAmount = (amount) => Number(amount || 0).toFixed(2);

const withQueryParams = (url, params) => {
  try {
    const parsed = new URL(url);
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        parsed.searchParams.set(key, value);
      }
    });
    return parsed.toString();
  } catch (error) {
    return "";
  }
};

export const paymentMethods = PAYMENT_METHODS;

export const isPaymentMethodConfigured = (method) => {
  if (method === "paypal") {
    return Boolean(normalizePayPalHandle(import.meta.env.VITE_PAYPAL_ME_HANDLE));
  }
  if (method === "cash_app") {
    return Boolean(normalizeCashAppHandle(import.meta.env.VITE_CASHAPP_CASHTAG));
  }
  if (method === "venmo") {
    return Boolean(normalizeVenmoHandle(import.meta.env.VITE_VENMO_HANDLE));
  }
  if (method === "apple_pay") {
    return Boolean(normalizeHandle(import.meta.env.VITE_APPLE_PAY_CHECKOUT_URL));
  }
  return false;
};

export const getPaymentMethodSetupVar = (method) => PAYMENT_METHODS[method]?.setupVar || "";

export const buildPaymentUrl = ({ method, amount, orderId, customerName }) => {
  const total = toUsdAmount(amount);
  const note = encodeURIComponent(`Order ${orderId}`);

  if (method === "paypal") {
    const handle = normalizePayPalHandle(import.meta.env.VITE_PAYPAL_ME_HANDLE);
    if (!handle) return "";
    return `https://www.paypal.com/paypalme/${encodeURIComponent(handle)}/${total}`;
  }

  if (method === "cash_app") {
    const cashtag = normalizeCashAppHandle(import.meta.env.VITE_CASHAPP_CASHTAG);
    if (!cashtag) return "";
    return `https://cash.app/$${encodeURIComponent(cashtag)}?amount=${encodeURIComponent(total)}&note=${note}`;
  }

  if (method === "venmo") {
    const handle = normalizeVenmoHandle(import.meta.env.VITE_VENMO_HANDLE);
    if (!handle) return "";
    return `https://account.venmo.com/pay?recipients=${encodeURIComponent(handle)}&amount=${encodeURIComponent(total)}&note=${note}`;
  }

  if (method === "apple_pay") {
    const checkoutUrl = normalizeHandle(import.meta.env.VITE_APPLE_PAY_CHECKOUT_URL);
    if (!checkoutUrl) return "";

    return withQueryParams(checkoutUrl, {
      amount: total,
      order_id: orderId,
      customer: customerName || "",
      method: "apple_pay"
    });
  }

  return "";
};
