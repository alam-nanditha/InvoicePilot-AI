const CURRENCY_CONFIG = {
  INR: { symbol: "₹", locale: "en-IN" },
  USD: { symbol: "$", locale: "en-US" },
  EUR: { symbol: "€", locale: "de-DE" },
  GBP: { symbol: "£", locale: "en-GB" },
};

export const getCurrencySymbol = (currency = "INR") =>
  (CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR).symbol;

export const formatAmount = (amount, currency = "INR") => {
  const { symbol, locale } = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  return `${symbol}${Number(amount || 0).toLocaleString(locale)}`;
};

export const formatDueDate = (dateValue) => {
  if (!dateValue) return "—";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "--";

export const generateInvoiceNumber = (prefix = "INV") => {
  const safePrefix = (prefix || "INV").trim().toUpperCase();
  const year = new Date().getFullYear();
  const suffix = (
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 6)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`.slice(-6)
  ).toUpperCase();
  return `${safePrefix}-${year}-${suffix}`;
};

export const getDefaultDueDate = (dueDays = 30) => {
  const date = new Date();
  date.setDate(date.getDate() + Number(dueDays || 0));
  return date.toISOString().split("T")[0];
};
