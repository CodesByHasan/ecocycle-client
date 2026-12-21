const TIME_ZONE = "Asia/Dhaka";

const DATE_TIME = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE });
const DATE = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: TIME_ZONE });

const asDate = (value: string | Date | null | undefined): Date | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDateTime = (value: string | Date | null | undefined): string => {
  const date = asDate(value);
  return date ? DATE_TIME.format(date) : "Not available";
};

export const formatDate = (value: string | Date | null | undefined): string => {
  const date = asDate(value);
  return date ? DATE.format(date) : "Not available";
};

/** Formats a YYYY-MM-DD string without shifting it across time zones. */
export const formatDateOnly = (value: string | null | undefined): string =>
  value ? formatDate(`${value}T00:00:00+06:00`) : "Not available";

export const roundMoney = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export const formatBDT = (amount: number | null | undefined): string =>
  amount === null || amount === undefined ? "—" : `৳${amount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatKg = (value: number | null | undefined): string =>
  value === null || value === undefined ? "—" : `${value.toLocaleString("en-BD", { maximumFractionDigits: 2 })} kg`;

export const todayInDhaka = (): string => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.length === 0 ? "?" : parts.map((part) => part.charAt(0).toUpperCase()).join("");
};
