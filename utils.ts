/**
 * Format a number as currency (Indonesian Rupiah)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("Rp", "")
    .trim()
}

/**
 * Normalize a value to a scale of 1-5
 */
export function normalizeScale(value: number, min: number, max: number): number {
  return 1 + ((value - min) / (max - min)) * 4
}
