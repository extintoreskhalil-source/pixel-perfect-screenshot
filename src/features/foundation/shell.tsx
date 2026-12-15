import { Link, useLocation } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { LayoutDashboard, Users, ScanSearch, ChartNoAxesCombined, GitBranch, FileText, Wrench, Wallet, CalendarDays, Package, Truck, ShieldCheck, Settings2, ChevronDown, ChevronRight, LogOut, ArrowUpRight, Menu, X, Flame, LockKeyhole, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

export function Brand() { return <div className="flex items-center gap-3"><div className="brand-symbol"><Flame size={25} strokeWidth={2.1}/></div><div><div className="brand-name">ARAGUAIA <span>OS</span></div><div className="mt-0.5 text-[9px] font-medium uppercase tracking-[1.8px] text-sidebar-muted">Gestão & inteligência</div></div></div>; }
const futureGroups = [
  { title: 'Comercial', items: [{ name: 'Clientes', icon: Users, phase: 2 }, { name: 'Inteligência da carteira', icon: ChartNoAxesCombined, phase: 2 }, { name: 'Prospecção', icon: ScanSearch, phase: 3 }, { name: 'Pipeline de vendas', icon: GitBranch, phase: 4 }, { name: 'Orçamentos', icon: FileText, phase: 4 }] },
  { title: 'Operações', items: [{ name: 'Serviços', icon: Wrench, phase: 5 }, { name: 'Financeiro', icon: Wallet, phase: 6 }, { name: 'Agenda e renovações', icon: CalendarDays, phase: 7 }, { name: 'Estoque', icon: Package, phase: 8 }, { name: 'Fornecedores', icon: Truck, phase: 8 }] },
];
export function AppShell({ children, title = 'Visão geral', authenticated = false }: { children: ReactNode; title?: string; authenticated?: boolean }) {
  const [open, setOpen] = useState(false);
  const path = useLocation({ select: s => s.pathname });
  return <div>
    {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} aria-hidden="true"/>}
    <aside className={`app-sidebar ${open ? 'app-sidebar-open' : ''}`}>
      <div className="flex h-[87px] shrink-0 items-center justify-between px-6"><Brand/><Button className="mobile-menu text-sidebar-muted" variant="ghost" size="icon" aria-label="Fechar menu" onClick={() => setOpen(false)}><X/></Button></div>
      <div className="mx-4 flex items-center gap-3 rounded-md border border-sidebar-active px-3 py-3"><div className="grid size-8 place-items-center rounded bg-sidebar-active text-xs font-bold">AE</div><div className="min-w-0 flex-1"><div className="text-xs font-semibold">Araguaia Extintores</div><div className="mt-1 text-[10px] text-sidebar-muted">Ambiente empresarial</div></div><ChevronDown size={13} className="text-sidebar-muted"/></div>
      <nav className="mt-5 flex-1 overflow-y-auto px-4 pb-4" aria-label="Navegação principal">
        <Button asChild variant="ghost" className={`nav-item ${path === '/' || path === '/painel' ? 'nav-item-active' : ''}`}><Link to={authenticated ? '/painel' : '/'} onClick={() => setOpen(false)}><LayoutDashboard/>Visão geral</Link></Button>
        {futureGroups.map(group => <div key={group.title}><div className="nav-group-title">{group.title}</div><div className="space-y-0.5">{group.items.map(item => <div key={item.name} title={`Previsto na fase ${item.phase}`}><Button variant="ghost" className="nav-item" disabled><item.icon/>{item.name}</Button></div>)}</div></div>)}
        <div className="nav-group-title">Administração</div>
        <Button asChild variant="ghost" className={`nav-item ${path === '/qualidade' ? 'nav-item-active' : ''}`}><Link to="/qualidade" onClick={() => setOpen(false)}><ShieldCheck/>Central de Qualidade</Link></Button>
        <Button asChild variant="ghost" className={`nav-item ${path === '/configuracoes' ? 'nav-item-active' : ''}`}><Link to="/configuracoes" onClick={() => setOpen(false)}><Settings2/>Configurações</Link></Button>
        <Button asChild variant="ghost" className={`nav-item ${path === '/projeto' ? 'nav-item-active' : ''}`}><Link to="/projeto" onClick={() => setOpen(false)}><BookOpen/>Plano do projeto</Link></Button>
      </nav>
      <div className="mx-4 mb-5 border-t border-sidebar-active pt-4"><div className="flex items-center gap-2 px-2 text-[11px] text-sidebar-muted"><span className="size-1.5 rounded-full bg-success"/>Fundação em implantação<span className="ml-auto text-[9px]">v0.1</span></div></div>
    </aside>
    <div className="app-main">
      <header className="app-topbar"><div className="flex min-w-0 items-center gap-3"><Button className="mobile-menu" variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu/></Button><span className="hidden text-xs text-muted-foreground sm:inline">Área de trabalho</span><ChevronRight className="hidden text-muted-foreground sm:block" size={13}/><span className="truncate text-xs font-semibold">{title}</span></div>
        <div className="flex shrink-0 items-center gap-4"><span className="hidden items-center gap-1.5 text-[11px] text-muted-foreground lg:flex"><LockKeyhole size={12}/> Acesso individual</span>{authenticated ? <Button variant="outline" size="sm" onClick={async () => { await supabase.auth.signOut(); window.location.assign('/auth'); }}><LogOut/>Sair</Button> : <Button asChild size="sm"><Link to="/auth">Entrar no sistema<ArrowUpRight/></Link></Button>}</div>
      </header>
      <main className="page-content">{children}</main>
      <footer className="flex flex-wrap items-center justify-between gap-2 px-8 pb-6 pt-3 text-[10px] text-muted-foreground"><span>ARAGUAIA OS · Centro de controle empresarial</span><span>Goiânia, Goiás <span className="mx-2">/</span> Fase 01 de 09</span></footer>
    </div>
  </div>;
}
