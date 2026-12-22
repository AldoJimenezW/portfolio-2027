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

const ufFormatter = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 });

/** Formats an amount in UF (Unidad de Fomento) for display, e.g. 22 → "22 UF", 2.5 → "2,5 UF". */
export function formatUF(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError(`formatUF: invalid amount ${amount}`);
  }
  return `${ufFormatter.format(amount)} UF`;
}
