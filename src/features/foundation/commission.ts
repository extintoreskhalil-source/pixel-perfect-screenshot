type CommissionRates = { service: number; product: number };
export const DEFAULT_COMMISSION: Readonly<CommissionRates> = { service: 26, product: 10 };

export function commissionForClosedSale(
  total: number,
  category: 'service' | 'product',
  closed: boolean,
  rates: CommissionRates = DEFAULT_COMMISSION,
): number {
  if (!Number.isFinite(total) || total < 0) throw new Error('Valor inválido');
  if (!closed) return 0;
  return Math.round(total * rates[category]) / 100;
}

