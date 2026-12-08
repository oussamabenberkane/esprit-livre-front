// "3750" → "3 750 DA" (French grouping with a narrow no-break space).
export const formatDa = (amount, currency = 'DA') => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '';
  return `${Math.round(value).toLocaleString('fr-FR')} ${currency}`;
};

// "+213550123456" or "0550123456" → "0550 12 34 56"; anything else is returned as typed.
export const formatAlgerianPhone = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  const nine = digits.length >= 9 ? digits.slice(-9) : null;
  if (!nine || !/^[567]/.test(nine)) return phone || '';
  const local = `0${nine}`;
  return `${local.slice(0, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
};

// Accepts "0550 12 34 56", "+213 550…", "213550…": returns "0550123456", or null if not a mobile number.
export const normalizeAlgerianMobile = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  let nine = null;
  if (digits.length === 10 && digits.startsWith('0')) nine = digits.slice(1);
  else if (digits.length === 12 && digits.startsWith('213')) nine = digits.slice(3);
  else if (digits.length === 9) nine = digits;
  return nine && /^[567]\d{8}$/.test(nine) ? `0${nine}` : null;
};

export const isValidEmail = (value) => /^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$/.test(String(value || '').trim());
