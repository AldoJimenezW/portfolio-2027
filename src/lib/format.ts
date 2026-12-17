const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

/** Formats a CLP amount for display, e.g. 250000 → "$250.000". */
export function formatCLP(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatCLP: invalid amount ${amount}`);
  }
  return clpFormatter.format(Math.round(amount));
}
