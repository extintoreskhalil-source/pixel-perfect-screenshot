import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { commissionSettingsSchema } from './rules';
import { requireCompanyAdmin } from './authorization';

export const getFoundation = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roles, error } = await context.supabase.from('user_roles').select('company_id, role').eq('user_id', context.userId).order('company_id').limit(20);
    if (error) throw new Error('Não foi possível consultar seu acesso.');
    const membership = roles?.[0];
    if (!membership) return { company: null, settings: null, role: null, audit: [] };
    const [company, settings, audit] = await Promise.all([
      context.supabase.from('companies').select('id, name').eq('id', membership.company_id).single(),
      context.supabase.from('company_settings').select('company_id, service_commission, product_commission, updated_at').eq('company_id', membership.company_id).single(),
      membership.role === 'admin' ? context.supabase.from('audit_logs').select('id, action, created_at').eq('company_id', membership.company_id).order('created_at', { ascending: false }).limit(10) : Promise.resolve({ data: [], error: null }),
    ]);
    if (company.error || settings.error || audit.error) throw new Error('Não foi possível carregar a empresa. Tente novamente.');
    return { company: company.data, settings: settings.data, role: membership.role, audit: audit.data ?? [] };
  });

export const updateCommissionSettings = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => commissionSettingsSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: role, error } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId).eq('company_id', data.companyId).maybeSingle();
    if (error) throw new Error('Somente administradores podem alterar as comissões.');
    requireCompanyAdmin(role?.role);
    const result = await context.supabase.from('company_settings').update({ service_commission: data.serviceCommission, product_commission: data.productCommission }).eq('company_id', data.companyId).select('service_commission, product_commission').single();
    if (result.error) throw new Error('Não foi possível salvar as comissões.');
    return result.data;
  });

