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
type Mode='login'|'signup'|'forgot'|'recover';
export default function LoginPage(){
 const router=useRouter();const {session,authReady}=useData();
 const [mode,setMode]=useState<Mode>('login');const [ready,setReady]=useState(false);
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failure,setFailure]=useState(false);
 useEffect(()=>{const hash=new URLSearchParams(window.location.hash.slice(1));if(hash.get('type')==='recovery'||sessionStorage.getItem('esteticapro-recovery')==='yes'){sessionStorage.setItem('esteticapro-recovery','yes');setMode('recover')}if(hash.get('error_description')){setMessage('O link não é válido ou expirou. Solicite um novo e-mail.');setFailure(true)}
 const subscription=supabase?.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){sessionStorage.setItem('esteticapro-recovery','yes');setMode('recover')}}).data.subscription;setReady(true);return()=>subscription?.unsubscribe()},[]);
 useEffect(()=>{if(ready&&authReady&&session&&mode!=='recover'&&!sessionStorage.getItem('esteticapro-recovery'))router.replace('/dashboard')},[ready,session,authReady,mode,router]);
 function select(m:Mode){setMode(m);setMessage('');setPassword('');setFailure(false)}
 async function submit(e:React.FormEvent){e.preventDefault();setMessage('');setFailure(false);if(localDemo){router.push('/dashboard');return}if(!supabase){setMessage('O banco não está configurado.');setFailure(true);return}setBusy(true);
 try{if(mode==='forgot'){const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/login'});if(error){setFailure(true);setMessage('Não foi possível solicitar o e-mail agora. Tente novamente mais tarde.')}else setMessage('Se o endereço estiver cadastrado, você receberá um link para criar uma nova senha.');return}
 if(mode==='recover'){if(!session){setFailure(true);setMessage('Link inválido ou expirado. Solicite outro e-mail.');return}const {error}=await supabase.auth.updateUser({password});if(error){setFailure(true);setMessage('Não foi possível redefinir a senha. Solicite um novo link.');return}sessionStorage.removeItem('esteticapro-recovery');router.replace('/dashboard');return}
 const result=mode==='signup'?await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+'/login'}}):await supabase.auth.signInWithPassword({email:email.trim(),password});
 if(result.error){setFailure(true);setMessage(mode==='signup'?'Não foi possível criar a conta. Confira o e-mail e a senha; se já existir, entre.':'Não foi possível entrar. Confira seu e-mail, senha e confirmação do cadastro.');return}if(result.data.session){sessionStorage.removeItem('esteticapro-recovery');router.replace('/dashboard')}else setMessage('Confira seu e-mail para confirmar o cadastro. Depois, volte aqui e faça login.');
 }catch{setFailure(true);setMessage('Conexão indisponível. Tente novamente.')}finally{setBusy(false)}}
 const labels={login:'Entrar',signup:'Criar conta',forgot:'Enviar link',recover:'Redefinir senha'};
 return <main className="min-h-screen grid md:grid-cols-2 bg-background text-foreground">
 <section className="hidden md:flex flex-col justify-center p-12 border-r border-border bg-card"><div className="max-w-lg"><div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-blue-300 text-sm mb-8"><Cloud className="h-4 w-4"/> Gestão conectada</div><h1 className="font-headline text-5xl font-bold leading-tight">Seu pátio.<br/>Sua equipe.<br/><span className="text-primary">Tudo sob controle.</span></h1><p className="mt-6 text-lg text-muted-foreground">Ordens, entregas e recebimentos em uma única central de comando.</p><div className="mt-10 flex gap-3 text-sm text-muted-foreground"><ShieldCheck className="text-emerald-400 h-5 w-5"/> Dados isolados por conta</div></div></section>
 <section className="flex items-center justify-center p-5 md:p-10"><Card className="w-full max-w-md glass-card"><CardHeader className="space-y-3"><div className="bg-primary p-3 rounded-xl w-fit"><Car className="text-white h-7 w-7"/></div><CardTitle className="font-headline text-3xl">Estetica<span className="text-primary">Pro</span></CardTitle><CardDescription>{mode==='forgot'?'Recupere o acesso à sua conta.':mode==='recover'?'Crie uma nova senha para sua conta.':mode==='signup'?'Crie sua conta para guardar os registros na nuvem.':'Acesse sua central de comando automotivo.'}</CardDescription></CardHeader><CardContent><form onSubmit={submit} className="space-y-4">
 {localDemo?<p className="text-sm">Modo local de demonstração. Os registros ficam somente neste navegador.</p>:<>{mode!=='recover'&&<div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="h-12"/></div>}{mode!=='forgot'&&<div className="space-y-2"><Label htmlFor="password">{mode==='recover'?'Nova senha':'Senha'}</Label><Input id="password" type="password" minLength={mode==='recover'||mode==='signup'?8:6} autoComplete={mode==='login'?'current-password':'new-password'} required value={password} onChange={e=>setPassword(e.target.value)} className="h-12"/></div>}{!supabase&&<p className="text-amber-400 text-sm">Configuração do Supabase pendente.</p>}</>}
 {message&&<p role={failure?'alert':'status'} className={failure?'text-red-400 text-sm':'text-emerald-400 text-sm'}>{message}</p>}
 <Button type="submit" disabled={busy||(!supabase&&!localDemo)} className="w-full h-12 font-semibold">{busy?'Aguarde...':labels[mode]}<ArrowRight className="ml-2 h-4 w-4"/></Button>
 {!localDemo&&mode==='login'&&<Button type="button" variant="ghost" className="w-full" onClick={()=>select('forgot')}>Esqueci minha senha</Button>}
 {!localDemo&&<Button type="button" variant="outline" className="w-full" onClick={async()=>{if(mode==='recover'){sessionStorage.removeItem('esteticapro-recovery');await supabase?.auth.signOut()}select(mode==='login'?'signup':'login')}}>{mode==='login'?'Primeiro acesso? Criar conta':'Voltar ao login'}</Button>}
 <p className="text-xs flex items-center gap-2 text-muted-foreground"><Lock className="h-4 w-4"/> Nunca compartilhe sua senha.</p><Link href="/" className="text-xs text-muted-foreground hover:text-primary">Voltar ao site</Link></form></CardContent></Card></section></main>
}
