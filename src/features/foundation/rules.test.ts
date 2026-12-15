import { describe, expect, it } from 'vitest';
import { commissionForClosedSale, commissionSettingsSchema } from './rules';
describe('Regras comerciais Araguaia', () => {
  it('calcula 26% sobre recargas e serviços fechados', () => expect(commissionForClosedSale(1000, 'service', true)).toBe(260));
  it('calcula 10% sobre produtos fechados', () => expect(commissionForClosedSale(1000, 'product', true)).toBe(100));
  it('não calcula comissão antes do fechamento', () => expect(commissionForClosedSale(1000, 'service', false)).toBe(0));
  it('permite taxas futuras configuráveis', () => expect(commissionForClosedSale(1000, 'service', true, { service: 20, product: 5 })).toBe(200));
  it('recusa comissão fora do intervalo percentual', () => expect(commissionSettingsSchema.safeParse({ companyId: 'aa000000-0000-4000-8000-000000000001', serviceCommission: 101, productCommission: 10 }).success).toBe(false));
});
