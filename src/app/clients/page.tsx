"use client";
import React,{useMemo,useState} from 'react';
import Link from 'next/link';
import {AppLayout} from '@/components/layout/app-layout';
import {useData} from '@/context/data-context';
import {Card,CardContent,CardHeader,CardTitle} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Search,Car,Users,Calendar,ChevronRight,Phone,History} from 'lucide-react';
import {phoneKey,balance,dateBR,formatPlate,matchesOrder,money,normalizePlate,paymentState,statusLabel} from '@/lib/order-utils';
import type {VehicleEntry} from '@/lib/types';

export default function ClientsPage(){
  const {vehicles}=useData();
  const [query,setQuery]=useState('');
  const [expanded,setExpanded]=useState<string|null>(null);
  const groups=useMemo(()=>{
    const map=new Map<string,{name:string;phone:string;orders:VehicleEntry[]}>();
    for(const order of [...vehicles].sort((a,b)=>b.entryDate.localeCompare(a.entryDate))){
      const key=phoneKey(order.clientPhone)||order.clientName.toLowerCase().trim()||order.id;
      const group=map.get(key)||{name:order.clientName,phone:order.clientPhone,orders:[]};
      group.orders.push(order);map.set(key,group);
    }
    return [...map.entries()].filter(([,g])=>g.orders.some(o=>matchesOrder(o,query)));
  },[vehicles,query]);
  return <AppLayout><div className="max-w-6xl mx-auto space-y-5">
    <div className="flex flex-col sm:flex-row justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-widest text-primary">Relacionamento</div><h1 className="font-headline text-3xl md:text-4xl font-bold">Clientes e <span className="text-primary">veículos</span></h1><p className="text-muted-foreground mt-1">Histórico completo por cliente, telefone e placa.</p></div><Button asChild className="h-12"><Link href="/vehicles/new">Nova ordem de serviço</Link></Button></div>
    <div className="grid grid-cols-2 gap-3"><Card className="glass-card"><CardContent className="p-4 flex gap-3 items-center"><Users className="h-7 w-7 text-primary"/><div><p className="text-xs text-muted-foreground">Clientes encontrados</p><b className="text-2xl font-headline">{groups.length}</b></div></CardContent></Card><Card className="glass-card"><CardContent className="p-4 flex gap-3 items-center"><Car className="h-7 w-7 text-accent"/><div><p className="text-xs text-muted-foreground">Veículos encontrados</p><b className="text-2xl font-headline">{new Set(groups.flatMap(([,g])=>g.orders.map(o=>normalizePlate(o.plate)))).size}</b></div></CardContent></Card></div>
    <div className="relative"><Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground"/><Input aria-label="Buscar cliente, telefone ou placa" placeholder="Buscar cliente, telefone ou placa" value={query} onChange={e=>setQuery(e.target.value)} className="pl-11 h-12 rounded-xl"/></div>
    {groups.map(([key,group])=>{const byPlate=new Map<string,VehicleEntry[]>();group.orders.forEach(o=>{const plate=normalizePlate(o.plate);byPlate.set(plate,[...(byPlate.get(plate)||[]),o])});return <Card key={key} className="glass-card"><CardHeader className="p-4 flex flex-row justify-between gap-2"><div className="min-w-0"><CardTitle className="text-lg break-words">{group.name||'Cliente'}</CardTitle><p className="text-xs mt-1 text-muted-foreground flex gap-1 items-center"><Phone className="h-3 w-3"/>{group.phone||'Não informado'}</p></div><Badge variant="secondary">{byPlate.size} veículo(s)</Badge></CardHeader><CardContent className="p-4 pt-0 space-y-3">{[...byPlate.entries()].map(([plate,list])=>{const newest=list[0],id=key+'-'+plate,open=expanded===id;return <div key={plate} className="border border-white/10 bg-secondary/20 rounded-xl p-3 space-y-2"><button type="button" aria-expanded={open} onClick={()=>setExpanded(open?null:id)} className="flex justify-between items-start gap-2 w-full text-left"><div><p className="font-bold">{formatPlate(plate)} · {newest.make} {newest.model}</p><p className="text-xs text-muted-foreground"><Calendar className="inline h-3 w-3 mr-1"/>Último: {dateBR(newest.entryDate)} · {list.length} ordem(ns)</p></div><ChevronRight className={'h-5 w-5 shrink-0 transition-transform '+(open?'rotate-90':'')}/></button>
      {open&&<div className="space-y-2">{newest.vehicleNotes&&<p className="p-2 bg-primary/10 rounded-lg text-xs">{newest.vehicleNotes}</p>}{list.map(o=><Link key={o.id} href={'/vehicles/new?edit='+encodeURIComponent(o.id)} className="block rounded-lg bg-background/40 p-3"><div className="flex justify-between gap-2"><b className="text-sm">{dateBR(o.entryDate)}</b><span className="text-xs text-accent">{money(o.value)}</span></div><p className="text-xs text-muted-foreground mt-1">{o.services.join(', ')||'Serviços não registrados'}</p><div className="flex flex-wrap gap-1 mt-2"><Badge variant="outline">{statusLabel(o.status)}</Badge><Badge variant="secondary">{paymentState(o)} · {money(balance(o))}</Badge></div></Link>)}</div>}
      <div className="flex gap-2"><Button asChild size="sm" variant="secondary"><Link href={'/flow?plate='+encodeURIComponent(plate)}><History className="h-4 w-4 mr-1"/>Todas as ordens</Link></Button><Button asChild size="sm" variant="outline"><Link href={'/vehicles/new?plate='+encodeURIComponent(plate)}>Nova OS</Link></Button></div></div>})}</CardContent></Card>})}
    {!groups.length&&<Card className="glass-card"><CardContent className="p-10 text-center text-muted-foreground"><Users className="mx-auto h-9 w-9 mb-3"/>Nenhum cliente encontrado. Cadastre o primeiro pela ordem de serviço.</CardContent></Card>}
  </div></AppLayout>
}
