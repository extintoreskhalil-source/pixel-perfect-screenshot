import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ShieldCheck, CheckCircle2, Clock3, ArrowRight } from 'lucide-react';
import { foundationOptions } from '@/features/foundation/queries';
import { AppShell } from '@/features/foundation/shell';
import { Button } from '@/components/ui/button';
export const Route = createFileRoute('/_authenticated/qualidade')({
  head: () => ({ meta: [{ title: 'Central de Qualidade | ARAGUAIA OS' }, { name: 'description', content: 'Acompanhe a validação, dependências e segurança do ARAGUAIA OS.' }, { property: 'og:title', content: 'Central de Qualidade | ARAGUAIA OS' }, { property: 'og:description', content: 'Estado da fundação empresarial e etapas de validação.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(foundationOptions),
  component: Quality,
});
function Quality() {
  const { data } = useSuspenseQuery(foundationOptions);
  const checks = [
    ['Autenticação individual', 'Conta validada pelo serviço de acesso.', true],
    ['Vínculo empresarial', data.company ? data.company.name : 'Sua conta ainda não possui vínculo com uma empresa.', Boolean(data.company)],
    ['Comissões configuráveis', 'Valores iniciais: 26% em serviços e 10% em produtos.', Boolean(data.settings)],
    ['Políticas de isolamento', 'Políticas aplicadas; validação cruzada exigida antes de dados reais.', false],
    ['Recuperação de conta', 'Fluxo implementado; entrega de e-mail ainda não verificada.', false],
    ['Backup e restauração', 'Snapshot de banco não inclui documentos. Restauração ainda não testada.', false],
    ['Importação de clientes', 'Aguardando a validação de segurança e os arquivos históricos.', false],
  ];
  return <AppShell title="Central de Qualidade" authenticated><div className="mb-8"><div className="eyebrow mb-2 text-primary">Administração</div><h1 className="text-[28px] font-bold">Central de Qualidade</h1><p className="mt-2 text-xs text-muted-foreground">Uma visão transparente do que está configurado e do que ainda precisa ser validado.</p></div>
    {!data.company ? <div className="auth-message"><strong>Vínculo pendente.</strong> O primeiro administrador deve confirmar a conta autorizada. Nenhum dado empresarial foi liberado para esta conta.</div> : data.role !== 'admin' ? <p className="auth-message">A Central de Qualidade administrativa exige acesso de administrador.</p> : <><section className="panel"><div className="panel-header"><div className="flex items-center gap-3"><ShieldCheck className="text-primary"/><h2 className="panel-title">Fundação empresarial</h2></div><span className="status-pill status-pending">Validação em andamento</span></div>{checks.map(([name, detail, passed]) => <div key={String(name)} className="quality-row"><div className="flex min-w-0 items-start gap-3">{passed ? <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={17}/> : <Clock3 className="mt-0.5 shrink-0 text-warning" size={17}/>}<div><h3 className="text-xs font-semibold">{name}</h3><p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{detail}</p></div></div><span className={`status-pill ${passed ? '' : 'status-pending'}`}>{passed ? 'Verificado nesta sessão' : 'A validar'}</span></div>)}</section><section className="panel mt-6"><div className="panel-header"><h2 className="panel-title">Registro de alterações</h2><span className="text-xs text-muted-foreground">Últimas 10</span></div>{data.audit.length === 0 ? <p className="border-t px-6 py-8 text-xs text-muted-foreground">Nenhuma alteração de configuração registrada.</p> : data.audit.map(entry => <div className="quality-row" key={entry.id}><span className="text-xs">Configurações comerciais atualizadas</span><time className="text-[11px] text-muted-foreground">{new Date(entry.created_at).toLocaleString('pt-BR')}</time></div>)}</section></>}
    <Button asChild variant="outline" className="mt-6"><Link to="/projeto">Análise e próximos passos<ArrowRight/></Link></Button>
  </AppShell>;
}
