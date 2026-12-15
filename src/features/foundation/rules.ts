import { z } from 'zod';

export const DEFAULT_COMMISSION = { service: 26, product: 10 } as const;
export const commissionSettingsSchema = z.object({
  companyId: z.uuid(),
  serviceCommission: z.number().min(0).max(100),
  productCommission: z.number().min(0).max(100),
});

export function commissionForClosedSale(total: number, category: 'service' | 'product', closed: boolean, rates: { service: number; product: number } = DEFAULT_COMMISSION) {
  if (!Number.isFinite(total) || total < 0) throw new Error('Valor inválido');
  if (!closed) return 0;
  return Math.round(total * rates[category]) / 100;
}
