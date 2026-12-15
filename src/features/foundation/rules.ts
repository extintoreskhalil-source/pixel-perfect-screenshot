import { z } from 'zod';
export { commissionForClosedSale, DEFAULT_COMMISSION } from './commission';

export const commissionSettingsSchema = z.object({
  companyId: z.uuid(),
  serviceCommission: z.number().min(0).max(100),
  productCommission: z.number().min(0).max(100),
});

