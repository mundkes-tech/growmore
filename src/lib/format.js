/**
 * Utility to format monetary values cleanly, particularly for the Indian Numbering System.
 * Prevents UI layout breaks by shortening extremely large numbers.
 * 
 * @param {number} value - The numerical value to format.
 * @param {boolean} forceFull - If true, returns the full number formatted with commas.
 * @returns {string} Formatted currency string.
 */
export function formatCurrency(value, forceFull = false) {
  if (value === undefined || value === null || isNaN(value)) {
    return "₹0";
  }

  // Handle large numbers with short codes (Crores and Lakhs)
  if (!forceFull) {
    if (value >= 10000000) { // 1 Crore = 10,000,000
      const cr = value / 10000000;
      return `₹${cr.toLocaleString("en-IN", { maximumFractionDigits: 2 })} Cr`;
    } else if (value >= 100000) { // 1 Lakh = 100,000
      const lk = value / 100000;
      return `₹${lk.toLocaleString("en-IN", { maximumFractionDigits: 2 })} L`;
    }
  }

  // Normal formatting with up to 2 decimal places if it contains fractional parts
  return `₹${Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}
