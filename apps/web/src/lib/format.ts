/** Prices are stored as whole rupees (integers). */
export function formatPKR(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK")}`;
}

/** Short form buyers use: 1.5 Lac, 2.8 Lac, 12 Lac */
export function formatLac(amount: number): string {
  if (amount < 100_000) return `${Math.round(amount / 1000)}k`;
  const lac = amount / 100_000;
  return `${Number.isInteger(lac) ? lac : lac.toFixed(1)} Lac`;
}

export function discountPercent(price: number, compareAt?: number): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const WHATSAPP_NUMBER = "923219091399";

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
