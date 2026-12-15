import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/features/foundation/shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [{ title: 'Redefinir senha | ARAGUAIA OS' }, { name: 'description', content: 'Recupere com segurança sua conta individual do ARAGUAIA OS.' }, { property: 'og:title', content: 'Redefinir senha | ARAGUAIA OS' }, { property: 'og:description', content: 'Atualização segura da senha de acesso.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
    // The auth client processes recovery fragments; the root subscriber is the only session listener.
    supabase.auth.getUser().then(({ data }) => { setValid(recovery && Boolean(data.user)); setReady(true); });
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setMessage('As senhas não coincidem.'); return; }
    setBusy(true); setMessage('');
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage('Não foi possível atualizar a senha. Solicite um novo link.');
    else { setDone(true); await supabase.auth.signOut(); }
  }
  return <AppShell title="Redefinir senha"><div className="auth-form"><h1 className="mb-3 text-2xl font-bold">Defina sua nova senha</h1>{!ready ? <p className="text-muted-foreground">Verificando link…</p> : done ? <><p className="auth-message">Senha atualizada com sucesso.</p><Button asChild className="mt-5"><a href="/auth">Entrar no sistema</a></Button></> : !valid ? <><p className="auth-message auth-error">Link de recuperação inválido ou expirado. Solicite um novo link.</p><Button asChild className="mt-5"><a href="/auth">Voltar ao acesso</a></Button></> : <form onSubmit={submit} className="mt-6 space-y-5"><div><label htmlFor="new-password">Nova senha</label><Input id="new-password" type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password"/></div><div><label htmlFor="confirm-password">Confirme a senha</label><Input id="confirm-password" type="password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password"/></div>{message && <p role="alert" className="auth-message auth-error">{message}</p>}<Button disabled={busy} className="w-full">{busy ? 'Salvando…' : 'Salvar nova senha'}</Button></form>}</div></AppShell>;
}
