"use client";
import React,{useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {Car,Lock,ShieldCheck,Cloud,ArrowRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Card,CardContent,CardHeader,CardTitle,CardDescription} from '@/components/ui/card';
import {supabase,localDemo} from '@/lib/supabase-client';
import {useData} from '@/context/data-context';

export default function LoginPage(){
  const router=useRouter();const {session,authReady}=useData();
  const [mode,setMode]=useState<'login'|'signup'>('login');
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failure,setFailure]=useState(false);
  useEffect(()=>{if(authReady&&session)router.replace('/dashboard')},[session,authReady,router]);
  async function submit(e:React.FormEvent) {
    e.preventDefault();setMessage('');setFailure(false);
    if(localDemo){router.push('/dashboard');return}
    if(!supabase){setMessage('O Supabase ainda não está configurado.');setFailure(true);return}
    setBusy(true);
    try{
      const result=mode==='signup'?await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+'/login'}}):await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(result.error){setFailure(true);setMessage(mode==='signup'?'Não foi possível criar a conta. Confira o e-mail e a senha; se já existir, entre.':'Não foi possível entrar. Confira seu e-mail, senha e confirmação do cadastro.');return}
      if(result.data.session)router.replace('/dashboard');
      else setMessage('Confira seu e-mail para confirmar o cadastro. Depois, volte aqui e faça login.');
    }catch{setFailure(true);setMessage('Conexão indisponível. Tente novamente.')}
    finally{setBusy(false)}
  }
  return <main className="min-h-screen grid md:grid-cols-2 bg-[#020617] text-foreground">
    <section className="hidden md:flex flex-col justify-center p-12 relative overflow-hidden border-r border-white/5 bg-gradient-to-br from-[#0b1735] via-[#020617] to-[#072a34]"><div className="absolute w-96 h-96 bg-primary/15 rounded-full blur-[130px] -right-20 -top-20"/><div className="relative max-w-lg"><div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-primary text-sm mb-8"><Cloud className="h-4 w-4"/> Gestão conectada</div><h1 className="font-headline text-5xl font-bold leading-tight">Seu pátio.<br/>Sua equipe.<br/><span className="text-primary">Tudo sob controle.</span></h1><p className="mt-6 text-lg text-muted-foreground">Registre ordens e acompanhe entregas com segurança em qualquer dispositivo conectado à sua conta.</p><div className="mt-10 flex gap-3 text-sm text-muted-foreground"><ShieldCheck className="text-accent h-5 w-5"/> Dados isolados por conta</div></div></section>
    <section className="flex items-center justify-center p-5 md:p-10"><Card className="w-full max-w-md glass-card border-white/10"><CardHeader className="space-y-3"><div className="bg-primary p-3 rounded-2xl w-fit shadow-lg shadow-primary/20"><Car className="text-white h-7 w-7"/></div><CardTitle className="font-headline text-3xl">Estetica<span className="text-primary">Pro</span></CardTitle><CardDescription>{mode==='signup'?'Crie sua conta para guardar os registros na nuvem.':'Acesse sua central de comando automotivo.'}</CardDescription></CardHeader><CardContent>
      <form onSubmit={submit} className="space-y-4">
        {localDemo?<p className="text-sm">Modo local de demonstração. Os registros ficam somente neste navegador.</p>:<>
        <div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="h-12 rounded-xl"/></div>
        <div className="space-y-2"><Label htmlFor="password">Senha</Label><Input id="password" type="password" minLength={6} autoComplete={mode==='signup'?'new-password':'current-password'} required value={password} onChange={e=>setPassword(e.target.value)} className="h-12 rounded-xl"/></div>
        {!supabase&&<p className="text-amber-400 text-sm">Configuração do Supabase pendente.</p>}</>}
        {message&&<p role={failure?'alert':'status'} className={failure?'text-red-400 text-sm':'text-emerald-400 text-sm'}>{message}</p>}
        <Button type="submit" disabled={busy||(!supabase&&!localDemo)} className="w-full h-12 rounded-xl font-bold">{busy?'Aguarde...':mode==='signup'?'Criar conta':'Entrar'}<ArrowRight className="ml-2 h-4 w-4"/></Button>
        {!localDemo&&<Button type="button" variant="ghost" className="w-full" onClick={()=>{setMode(mode==='login'?'signup':'login');setMessage('')}}>{mode==='login'?'Primeiro acesso? Criar conta':'Já possui conta? Entrar'}</Button>}
        <p className="text-xs flex items-center gap-2 text-muted-foreground"><Lock className="h-4 w-4"/> Nunca compartilhe sua senha.</p>
        <Link href="/" className="text-xs text-muted-foreground hover:text-primary">Voltar ao site</Link>
      </form>
    </CardContent></Card></section>
  </main>;
}
