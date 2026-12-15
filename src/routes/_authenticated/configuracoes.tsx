import { createFileRoute } from '@tanstack/react-router';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type FormEvent } from 'react';
import { Save, BadgePercent } from 'lucide-react';
import { foundationOptions } from '@/features/foundation/queries';
import { updateCommissionSettings } from '@/features/foundation/foundation.functions';
import { commissionSettingsSchema } from '@/features/foundation/rules';
import { AppShell } from '@/features/foundation/shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export const Route = createFileRoute('/_authenticated/configuracoes')({
  head: () => ({ meta: [{ title: 'Configurações comerciais | ARAGUAIA OS' }, { name: 'description', content: 'Regras comerciais individuais da empresa com acesso administrativo.' }, { property: 'og:title', content: 'Configurações comerciais | ARAGUAIA OS' }, { property: 'og:description', content: 'Comissões configuráveis com registro de alterações.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(foundationOptions),
  component: Settings,
});
function Settings() {
  const { data } = useSuspenseQuery(foundationOptions);
  return <AppShell title="Configurações" authenticated><div className="eyebrow mb-2 text-primary">Administração</div><h1 className="text-[28px] font-bold">Configurações comerciais</h1><p className="mb-8 mt-2 text-xs text-muted-foreground">Regras da empresa e controle de comissões.</p>{data.settings && data.company ? <CommissionForm key={`${data.settings.service_commission}-${data.settings.product_commission}`} companyId={data.company.id} initialService={data.settings.service_commission} initialProduct={data.settings.product_commission} admin={data.role === 'admin'}/> : <p className="auth-message">Sua conta ainda não tem acesso a uma empresa. As configurações não foram liberadas.</p>}</AppShell>;
}
function CommissionForm({ companyId, initialService, initialProduct, admin }: { companyId: string; initialService: number; initialProduct: number; admin: boolean }) {
  const [service, setService] = useState(String(initialService));
  const [product, setProduct] = useState(String(initialProduct));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const update = useServerFn(updateCommissionSettings);
  const queryClient = useQueryClient();
  async function submit(e: FormEvent) {
    e.preventDefault(); setMessage('');
    const input = commissionSettingsSchema.safeParse({ companyId, serviceCommission: Number(service), productCommission: Number(product) });
    if (!input.success) { setMessage('Informe percentuais entre 0 e 100.'); return; }
    setBusy(true);
    try { await update({ data: input.data }); setMessage('Comissões salvas. Alteração registrada na auditoria.'); await queryClient.invalidateQueries({ queryKey: ['foundation'] }); }
    catch { setMessage('Não foi possível salvar. Confira suas permissões e tente novamente.'); }
    finally { setBusy(false); }
  }
  return <section className="panel max-w-2xl"><div className="panel-header"><h2 className="panel-title flex items-center gap-2"><BadgePercent size={18} className="text-primary"/>Comissões no fechamento</h2><span className="status-pill">{admin ? 'Administrador' : 'Somente leitura'}</span></div><form className="border-t p-6" onSubmit={submit}><div className="grid gap-6 sm:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold" htmlFor="service-commission">Recargas e serviços (%)</label><Input id="service-commission" type="number" min="0" max="100" step="0.01" required disabled={!admin} value={service} onChange={e => setService(e.target.value)}/></div><div><label className="mb-2 block text-xs font-semibold" htmlFor="product-commission">Venda de produtos (%)</label><Input id="product-commission" type="number" min="0" max="100" step="0.01" required disabled={!admin} value={product} onChange={e => setProduct(e.target.value)}/></div></div><p className="mt-5 text-xs leading-relaxed text-muted-foreground">Percentual sobre o valor total da respectiva categoria. A comissão será calculada quando a venda for fechada.</p>{message && <p className="auth-message mt-5" role="status">{message}</p>}<Button disabled={busy || !admin} className="mt-6"><Save/>{busy ? 'Salvando…' : 'Salvar comissões'}</Button></form></section>;
}
