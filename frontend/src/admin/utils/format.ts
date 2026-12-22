// Shared display helpers for admin tables. Guard against missing or
// malformed values so the UI never renders "Invalid Date" / "NaN".

export const formatDate = (value?: string | null, withTime = false): string => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return withTime ? date.toLocaleString() : date.toLocaleDateString();
};

export const formatPrice = (value?: number | string | null): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (num === undefined || num === null || Number.isNaN(num)) return 'N/A';
  return `₹${num.toFixed(2)}`;
};

// Pulls a readable message out of an RTK Query / NestJS error.
export const getErrorMessage = (error: unknown, fallback: string): string => {
  const message = (error as { data?: { message?: string | string[] } })?.data?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message || fallback;
};
