import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AppShell } from '@/features/foundation/shell';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Acesso individual | ARAGUAIA OS' },
    { name: 'description', content: 'Entre com sua conta individual no ambiente seguro do ARAGUAIA OS.' },
    { property: 'og:title', content: 'Acesso individual | ARAGUAIA OS' },
    { property: 'og:description', content: 'Acesso autorizado à gestão da Araguaia Extintores.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Auth,
});
function GoogleMark() { return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>; }
function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { let active = true; supabase.auth.getUser().then(({ data }) => { if (active && data.user) navigate({ to: '/painel', replace: true }); }); return () => { active = false; }; }, [navigate]);
  function changeMode(next: typeof mode) { setMode(next); setMessage(''); setError(''); setPassword(''); }
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'forgot') {
        const result = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setMessage('Se este e-mail estiver cadastrado, você receberá um link para redefinir a senha.');
      } else if (mode === 'signup') {
        const result = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (result.error) throw result.error;
        if (result.data.session) await navigate({ to: '/painel' });
        else setMessage('Confira seu e-mail para confirmar a conta. O acesso à empresa só é liberado para usuários autorizados.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (result.error) throw result.error;
        await navigate({ to: '/painel' });
      }
    } catch { setError(mode === 'login' ? 'Não foi possível entrar. Confira o e-mail, a senha e a confirmação da conta.' : 'Não foi possível enviar a solicitação. Confira os dados e tente novamente.'); }
    finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setError('');
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` }); if (result.error) throw result.error; if (!('redirected' in result) || !result.redirected) await navigate({ to: '/painel' }); }
    catch { setError('Não foi possível concluir o acesso. Tente novamente.'); }
    finally { setBusy(false); }
  }
  return <AppShell title="Acesso individual"><section className="auth-form"><div className="mb-7 grid size-12 place-items-center rounded-lg bg-accent text-primary"><LockKeyhole size={23}/></div><div className="eyebrow mb-2 text-primary">ARAGUAIA OS</div><h1 className="text-2xl font-bold">{mode === 'signup' ? 'Crie seu acesso individual' : mode === 'forgot' ? 'Recupere seu acesso' : 'Bom ter você por aqui.'}</h1><p className="mb-7 mt-3 text-xs leading-relaxed text-muted-foreground">{mode === 'forgot' ? 'Informe o e-mail da sua conta.' : 'Seu acesso à gestão da Araguaia Extintores.'}</p>
    {mode !== 'forgot' && <div className="mb-6 grid gap-3"><Button variant="outline" className="google-button h-11 w-full" disabled={busy} onClick={() => social('google')}><GoogleMark/>Continuar com Google</Button><Button variant="outline" className="h-11 w-full" disabled={busy} onClick={() => social('lovable')}><LovableMark className="size-[18px]"/>Continuar com Lovable</Button><div className="mt-3 flex items-center gap-4 text-[10px] text-muted-foreground"><span className="h-px flex-1 bg-border"/>ou continue com e-mail<span className="h-px flex-1 bg-border"/></div></div>}
    <form onSubmit={submit} className="space-y-5"><div><label htmlFor="email">E-mail</label><Input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com"/></div>{mode !== 'forgot' && <div><div className="flex items-center justify-between"><label htmlFor="password">Senha</label>{mode === 'login' && <Button type="button" variant="link" className="mb-1 h-auto p-0 text-[11px]" onClick={() => changeMode('forgot')}>Esqueci minha senha</Button>}</div><div className="relative"><Input id="password" type={show ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'No mínimo 8 caracteres' : 'Digite sua senha'} className="pr-12"/><Button type="button" size="icon" variant="ghost" className="absolute right-1 top-1" aria-label={show ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShow(!show)}>{show ? <EyeOff/> : <Eye/>}</Button></div></div>}
      {message && <p className="auth-message" role="status">{message}</p>}{error && <p className="auth-message auth-error" role="alert">{error}</p>}<Button className="h-11 w-full" disabled={busy}>{busy ? 'Aguarde…' : mode === 'signup' ? 'Criar conta' : mode === 'forgot' ? 'Enviar link de recuperação' : 'Entrar no sistema'}{mode === 'forgot' ? <Mail/> : <ArrowRight/>}</Button></form>
    <div className="mt-6 text-center text-xs text-muted-foreground">{mode === 'login' ? <>Primeiro acesso? <Button variant="link" className="h-auto px-1 py-0 text-xs" onClick={() => changeMode('signup')}>Criar conta</Button></> : <Button variant="link" className="h-auto py-0 text-xs" onClick={() => changeMode('login')}>Voltar para entrar</Button>}</div><div className="mt-8 border-t pt-5 text-center text-[10px] leading-relaxed text-muted-foreground">Contas individuais. Dados isolados por empresa.<br/>Criar uma conta não concede acesso administrativo.</div><div className="mt-5 text-center"><Button asChild variant="link" size="sm"><Link to="/">Voltar à visão geral</Link></Button></div>
  </section></AppShell>;
}
