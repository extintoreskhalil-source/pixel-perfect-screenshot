import { describe, expect, it, vi } from 'vitest';
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (handler: unknown) => handler };
  return builder;
} }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
import { updateCommissionSettings } from './foundation.functions';

describe('Permissão para configurar comissões', () => {
  it('recusa membro comum antes de qualquer alteração', async () => {
    const lookup = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: { role: 'member' }, error: null }) };
    const from = vi.fn().mockReturnValue(lookup);
    const handler = updateCommissionSettings as unknown as (args: unknown) => Promise<unknown>;
    await expect(handler({ context: { userId: 'member-id', supabase: { from } }, data: { companyId: 'aa000000-0000-4000-8000-000000000001', serviceCommission: 26, productCommission: 10 } })).rejects.toThrow('Somente administradores');
    expect(from).toHaveBeenCalledTimes(1);
    expect(lookup.eq).toHaveBeenCalledWith('user_id', 'member-id');
    expect(lookup.eq).toHaveBeenCalledWith('company_id', 'aa000000-0000-4000-8000-000000000001');
  });
  it('recusa conta sem vínculo administrativo na empresa solicitada', async () => {
    const lookup = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) };
    const from = vi.fn().mockReturnValue(lookup);
    const handler = updateCommissionSettings as unknown as (args: unknown) => Promise<unknown>;
    await expect(handler({ context: { userId: 'other-tenant-user', supabase: { from } }, data: { companyId: 'aa000000-0000-4000-8000-000000000001', serviceCommission: 26, productCommission: 10 } })).rejects.toThrow('Somente administradores');
    expect(from).toHaveBeenCalledTimes(1);
  });
});
