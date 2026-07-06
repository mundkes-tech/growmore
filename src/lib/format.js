function abbreviate(value) {
  if (value === undefined || value === null || isNaN(value)) return "₹0";

  if (value < 1000) return `₹${Math.round(value)}`;

  if (value < 100000) return `₹${Math.round(value).toLocaleString("en-IN")}`;

  if (value < 10000000) {
    const lakh = value / 100000;
    const decimals = lakh < 10 ? 2 : 1;
    return `₹${Number(lakh.toFixed(decimals)).toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })} Lakh`;
  }

  const cr = value / 10000000;
  if (cr < 100) {
    return `₹${cr.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} Cr`;
  }
  return `₹${Math.round(cr).toLocaleString("en-IN")} Cr`;
}

export function formatCurrency(value) {
  return abbreviate(value);
}

export function formatAxis(value) {
  return abbreviate(value);
}

export function formatTooltip(value) {
  return abbreviate(value);
}
