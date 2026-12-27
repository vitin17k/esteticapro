"use client";
import React,{useEffect} from 'react';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {LayoutDashboard,PlusCircle,Kanban,Users,Settings,LogOut,Car,ChevronRight,Cloud,CloudOff,RefreshCw,ShieldCheck,Loader2,ContactRound,CalendarDays,Wallet,Menu,Home,ClipboardList} from 'lucide-react';
import {cn} from '@/lib/utils';
import {Button} from '@/components/ui/button';
import {useData} from '@/context/data-context';

const NAV_ITEMS=[
  {label:'Painel',href:'/dashboard',icon:Home},
  {label:'Nova OS',href:'/vehicles/new',icon:PlusCircle},
  {label:'Pátio',href:'/flow',icon:Kanban},
  {label:'Agenda',href:'/agenda',icon:CalendarDays},
  {label:'Financeiro',href:'/finance',icon:Wallet},
  {label:'Clientes',href:'/clients',icon:ContactRound,CalendarDays,Wallet,Menu,Home,ClipboardList},
  {label:'Equipe',href:'/employees',icon:Users},
  {label:'Orçamentos',href:'/quotes',icon:ClipboardList},
  {label:'Ajustes',href:'/settings',icon:Settings},
];

const MOBILE_NAV=[NAV_ITEMS[0],NAV_ITEMS[2],NAV_ITEMS[1],NAV_ITEMS[3],{label:'Mais',href:'/more',icon:Menu}];

export function AppLayout({children,mobileTask=false}:{children:React.ReactNode;mobileTask?:boolean}){
  const pathname=usePathname(),router=useRouter();
  const {authReady,session,cloud,demo,isLoaded,isSaving,error,company,reload,signOut,lastSynced,vehicles}=useData();
  useEffect(()=>{if(authReady&&cloud&&!session)router.replace('/login')},[authReady,cloud,session,router]);
  async function exit(){if(await signOut())router.replace('/login')}
  if(!authReady||(cloud&&!session))return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-7 w-7 animate-spin text-primary"/><span className="sr-only">Verificando acesso</span></div>;
  if(!cloud&&!demo)return <div className="min-h-screen grid place-items-center p-6 text-center"><div className="max-w-md glass-card p-8 rounded-3xl"><CloudOff className="mx-auto h-9 w-9 text-amber-400 mb-4"/><h1 className="text-2xl font-bold">Configuração do banco pendente</h1><p className="mt-2 text-muted-foreground">O EsteticaPro precisa da conexão Supabase para guardar registros com segurança. Os dados antigos deste navegador permanecem intactos.</p><Button asChild className="mt-5"><Link href="/login">Voltar</Link></Button></div></div>;
  if(!isLoaded)return <div className="min-h-screen grid place-items-center p-6"><div className="glass-card p-6 rounded-2xl text-center max-w-sm"><Cloud className="h-8 w-8 mx-auto text-primary mb-3"/><p>{error||'Carregando registros da sua estética...'}</p>{error&&<Button onClick={()=>void reload()} className="mt-3">Tentar novamente</Button>}</div></div>;

  return <div className="app-shell flex min-h-[100dvh] bg-background text-foreground font-body overflow-x-hidden">
    <aside className="hidden lg:flex w-56 shrink-0 flex-col border-r border-white/10 bg-card sticky top-0 h-screen z-20">
      <div className="px-5 py-7"><Link href="/dashboard" className="flex items-center gap-3"><div className="bg-primary p-2.5 rounded-xl shadow-lg shadow-primary/20"><Car className="text-white h-5 w-5"/></div><span className="font-headline font-bold text-2xl tracking-tighter">Estetica<span className="text-primary italic">Pro</span></span></Link><p className="text-xs text-muted-foreground mt-4 truncate">{company.name}</p></div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-6 mb-2">Operacional</div>
      <nav className="flex-1 px-3 space-y-2">{NAV_ITEMS.map(item=><Link key={item.href} href={item.href} aria-current={pathname===item.href?'page':undefined} className={cn("group flex gap-3 items-center rounded-xl px-4 py-2.5 transition-colors",pathname===item.href?"bg-primary text-white shadow-lg shadow-primary/20":"text-muted-foreground hover:bg-secondary/50 hover:text-white")}><item.icon className="h-5 w-5"/><span className="flex-1 font-semibold text-sm">{item.label}</span>{pathname===item.href&&<ChevronRight className="h-4 w-4"/>}</Link>)}</nav>
      <div className="p-4 border-t border-white/10 space-y-3"><p className="text-xs flex gap-2 items-center text-muted-foreground">{cloud?<ShieldCheck className="h-4 w-4 text-emerald-400"/>:<CloudOff className="h-4 w-4 text-amber-400"/>}{cloud?'Conta protegida':'Modo local'}</p>{session?.user.email&&<p className="text-xs truncate">{session.user.email}</p>}<Button disabled={isSaving} variant="ghost" className="w-full justify-start text-muted-foreground" onClick={exit}><LogOut className="mr-2 h-4 w-4"/> Sair</Button></div>
    </aside>
    <div className="flex-1 flex flex-col min-w-0 relative">
      <header className="app-topbar flex items-center justify-between gap-2 border-b border-white/10 bg-card/95 p-2.5 lg:px-8 lg:py-4 sticky top-0 z-40 backdrop-blur-xl">
        <div className="min-w-0"><div className="flex items-center gap-2 lg:hidden"><Car className="h-5 w-5 text-primary"/><span className="font-headline font-bold text-lg">EsteticaPro</span></div><p className="text-xs text-muted-foreground truncate">{company.name}</p><p className="hidden lg:block font-semibold text-sm">{new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'})}</p></div>
        <div className="flex items-center gap-1 sm:gap-2"><span className={cn('text-xs flex items-center gap-1 rounded-full px-2 py-1 border',error?'text-amber-300 border-amber-400/20':cloud?'text-emerald-400 border-emerald-400/20':'text-muted-foreground border-white/10')}>{isSaving?<Loader2 className="h-3.5 w-3.5 animate-spin"/>:cloud?<Cloud className="h-3.5 w-3.5"/>:<CloudOff className="h-3.5 w-3.5"/>}{isSaving?'Salvando':error?'Verificar':cloud?'Nuvem':'Local'}</span><Button title={lastSynced?"Atualizado às "+new Date(lastSynced).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):"Atualizar dados"} size="icon" variant="ghost" aria-label="Atualizar dados" disabled={isSaving} onClick={()=>void reload()}><RefreshCw className="h-4 w-4"/></Button><Button size="icon" variant="ghost" aria-label="Sair" className="lg:hidden" disabled={isSaving} onClick={exit}><LogOut className="h-4 w-4"/></Button></div>
      </header>
      {company.yardAlerts!==false&&vehicles.filter(v=>v.status!=="Agendado"&&v.status!=="Entregue"&&v.status!=="Cancelado").length>=(company.yardCapacity||10)&&<div role="status" className="mx-4 mt-3 p-3 border border-amber-400/30 rounded-xl bg-amber-500/10 text-amber-200 text-sm">Pátio atingiu a capacidade configurada ({company.yardCapacity||10} veículos).</div>}{error&&<div role="alert" className="mx-4 mt-3 p-3 border border-amber-400/30 rounded-xl bg-amber-500/10 text-amber-200 text-sm">{error}</div>}
      <main className={cn("flex-1 p-3 sm:p-4 lg:p-8 min-w-0",mobileTask?"pb-24 lg:pb-8":"pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8")}>{children}</main>
      {!mobileTask&&<nav aria-label="Navegação" className="mobile-nav lg:hidden grid grid-cols-5 gap-0.5 p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] bg-card/95 border-t border-white/10 fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl">{MOBILE_NAV.map(item=><Link key={item.href} href={item.href} aria-current={pathname===item.href?'page':undefined} className={cn("flex flex-col items-center justify-center gap-1 min-h-[56px] py-2 rounded-xl text-[11px] font-semibold",item.href==='/vehicles/new'?'bg-primary text-white':pathname===item.href?'bg-primary/15 text-primary':'text-muted-foreground')}><item.icon className="h-5 w-5"/>{item.label}</Link>)}</nav>}
    </div>
  </div>;
}
