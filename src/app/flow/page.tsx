"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { Search, MessageCircle, Car, Clock, Wrench, PackageCheck, RefreshCw, Wallet, Calendar, PlusCircle, XCircle, ClipboardList } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { VehicleEntry, VehicleStatus, PaymentMethod } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import { balance, cents, dateBR, dateTimeInput, isActive, isLate, localDate, matchesOrder, money, paymentState, paymentsFor, received, statusLabel, summaryFor } from '@/lib/order-utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const STATUS_COLUMNS = [
  { label:'Agendado',icon:Calendar,color:'text-blue-400 border-blue-400/20' },
  { label:'Na Fila',icon:Clock,color:'text-muted-foreground border-muted/20' },
  { label:'Em Lavagem/Serviço',icon:Wrench,color:'text-orange-400 border-orange-400/20' },
  { label:'Pronto para Entrega',icon:PackageCheck,color:'text-emerald-400 border-emerald-400/20' },
  { label:'Entregue',icon:RefreshCw,color:'text-primary border-primary/20' },
  { label:'Cancelado',icon:XCircle,color:'text-red-400 border-red-400/20' },
] as const;
const PAYMENT_METHODS: PaymentMethod[]=['Pix','Espécie','Crédito','Débito','Outro'];
const selectClass='w-full bg-secondary/50 border border-white/10 rounded-xl h-11 px-3 text-sm';

export default function FlowPage(){
  const {toast}=useToast();const {vehicles,updateVehicle,isLoaded,isSaving}=useData();
  const [search,setSearch]=useState('');const [status,setStatus]=useState('');const [payment,setPayment]=useState('');
  const [start,setStart]=useState('');const [end,setEnd]=useState('');const [showAll,setShowAll]=useState(false);
  const [selected,setSelected]=useState<string|null>(null);const [amount,setAmount]=useState('');const [method,setMethod]=useState<PaymentMethod>('Pix');
  const [payDate,setPayDate]=useState('');const [payError,setPayError]=useState('');const [historyId,setHistoryId]=useState<string|null>(null);const [copyFallback,setCopyFallback]=useState('');
  useEffect(()=>{const q=new URLSearchParams(window.location.search).get('plate');if(q){setSearch(q);setShowAll(true)}},[]);
  const now=Date.now();
  const filtered=useMemo(()=>vehicles.filter(v=>(showAll||!!search.trim()||!!status||!!payment||!!start||!!end||isActive(v))&&matchesOrder(v,search)&&(!status||v.status===status)&&(!payment||paymentState(v)===payment)&&(!start||localDate(new Date(v.entryDate))>=start)&&(!end||localDate(new Date(v.entryDate))<=end)).sort((a,b)=>Number(!isActive(a))-Number(!isActive(b))||(isActive(a)?(a.dueDate||'9999').localeCompare(b.dueDate||'9999'):b.entryDate.localeCompare(a.entryDate))),[vehicles,showAll,search,status,payment,start,end]);
  const active=vehicles.filter(isActive);const overdue=active.filter(v=>isLate(v,now)).length;const outstanding=vehicles.filter(v=>v.status!=='Cancelado').reduce((s,v)=>s+cents(balance(v)),0)/100;
  const selection=vehicles.find(v=>v.id===selected);const details=vehicles.find(v=>v.id===historyId);
  async function move(v:VehicleEntry,next:VehicleStatus){
    if(v.status===next)return;
    if(next==='Entregue'&&balance(v)>0&&!confirm('Esta ordem ainda tem '+money(balance(v))+' em aberto. Confirmar entrega sem quitar?'))return;
    if(next==='Cancelado'&&!confirm('Cancelar esta ordem? O histórico e os pagamentos serão preservados.'))return;
    if(!await updateVehicle(v.id,{status:next,lastStatusUpdate:new Date().toISOString(),payments:paymentsFor(v)},v))return toast({variant:'destructive',title:'Não foi possível salvar'});
    toast({title:'Status atualizado',description:statusLabel(next)});
  }
  function openPay(v:VehicleEntry){setSelected(v.id);setAmount('');setMethod('Pix');setPayDate(dateTimeInput());setPayError('')}
  async function addPayment(e:React.FormEvent){e.preventDefault();if(!selection)return;
    const amt=Number(amount);if(!Number.isFinite(amt)||cents(amt)<=0||cents(amt)>cents(balance(selection))){setPayError('Informe um valor positivo que não ultrapasse o saldo.');return}
    if(!payDate||!Number.isFinite(new Date(payDate).getTime())){setPayError('Informe a data do pagamento.');return}
    const record={id:crypto.randomUUID(),amount:cents(amt)/100,method,date:new Date(payDate).toISOString()};
    if(!await updateVehicle(selection.id,{payments:[...paymentsFor(selection),record],paymentMethod:method},selection)){setPayError('Não foi possível salvar o pagamento.');return}
    toast({title:'Pagamento registrado'});setSelected(null);
  }
  async function copy(v:VehicleEntry){const text=summaryFor(v);try{await navigator.clipboard.writeText(text);toast({title:'Resumo copiado',description:'Cole no WhatsApp. Nenhuma anotação interna foi incluída.'})}catch{setCopyFallback(text)}}
  function notify(v:VehicleEntry){const num=v.clientPhone.replace(/\D/g,'');const phone=num.length===10||num.length===11?'55'+num:num;if(phone.length<12||phone.length>13){toast({variant:'destructive',title:'Confira o telefone do cliente'});return}const msg='Olá, '+v.clientName+'! Seu '+(v.model||'veículo')+' ('+v.plate+') está pronto para retirada. '+(balance(v)>0?'Saldo a receber: '+money(balance(v))+'.':'Obrigado pela preferência!');window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer')}
  function renderCard(v:VehicleEntry){const late=isLate(v,now);return <Card key={v.id} className={cn('glass-card hover:border-primary/40 transition-all',late&&'border-red-500/60')}><CardContent className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-2"><Badge className="bg-primary/20 text-primary font-black px-2 py-1 rounded-lg">{v.plate}</Badge>{late&&<Badge variant="destructive">Atrasado</Badge>}</div>
      <div><p className="font-black text-lg leading-tight">{[v.make,v.model].filter(Boolean).join(' ')||'Veículo'}</p><p className="text-sm text-muted-foreground">{v.clientName}</p></div>
      <div className="flex flex-wrap gap-1">{v.services.map((s,i)=><span key={i} className="text-xs bg-primary/10 px-2 py-1 rounded-md text-primary">{s}</span>)}</div>
      <div className="text-xs text-muted-foreground"><Clock className="inline h-3 w-3 mr-1"/> Entrega: {dateBR(v.dueDate)}</div>
      <div className="border-t pt-3 flex justify-between gap-2 items-center text-sm"><div><b className="text-accent">{money(v.value)}</b><p className="text-xs">Saldo {money(balance(v))}</p></div><Badge variant={balance(v)>0?'secondary':'outline'} className={balance(v)>0?'text-amber-400':'text-emerald-400'}>{paymentState(v)}</Badge></div>
      <select disabled={isSaving} aria-label={'Status '+v.plate} className={selectClass} value={v.status} onChange={e=>move(v,e.target.value as VehicleStatus)}>{STATUS_COLUMNS.map(s=><option key={s.label} value={s.label}>{statusLabel(s.label)}</option>)}</select>
      <div className="grid grid-cols-2 gap-2"><Button variant="secondary" className="h-10" onClick={()=>setHistoryId(v.id)}><ClipboardList className="h-4 w-4 mr-1"/> Detalhes</Button><Button className="h-10" asChild><Link href={'/vehicles/new?edit='+encodeURIComponent(v.id)}>Editar OS</Link></Button>{balance(v)>0&&v.status!=='Cancelado'&&<Button variant="outline" className="h-10 col-span-2" onClick={()=>openPay(v)}><Wallet className="h-4 w-4 mr-1"/> Registrar pagamento</Button>}<Button variant="ghost" className="h-10 col-span-2" onClick={()=>copy(v)}><MessageCircle className="h-4 w-4 mr-1"/> Copiar resumo</Button>{v.status==='Pronto para Entrega'&&<Button variant="outline" className="h-10 col-span-2 text-emerald-400" onClick={()=>notify(v)}>Avisar retirada no WhatsApp</Button>}</div>
    </CardContent></Card>}
  return <AppLayout><div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><h1 className="font-headline text-3xl md:text-4xl font-bold">Fluxo de <span className="text-primary">trabalho</span></h1><p className="text-muted-foreground">Acompanhe o pátio, prazos e recebimentos.</p></div><Button asChild className="h-12 rounded-xl"><Link href="/vehicles/new"><PlusCircle className="mr-2 h-5 w-5"/> Nova ordem de serviço</Link></Button></header>
    <div className="grid grid-cols-3 gap-2">{[['Em atendimento',active.length],['Atrasados',overdue],['A receber',money(outstanding)]].map(([title,value],i)=><Card key={title} className="glass-card"><CardContent className="p-3"><p className="text-xs text-muted-foreground">{title}</p><p className={cn('text-lg md:text-2xl font-black break-words',i===1&&overdue>0?'text-red-400':'text-foreground')}>{value}</p></CardContent></Card>)}</div>
    <Card className="glass-card"><CardContent className="p-4 space-y-3"><div className="relative"><Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground"/><Input className="pl-11 h-12 rounded-xl" aria-label="Pesquisar placa, cliente ou telefone" placeholder="Pesquisar placa, cliente ou telefone" value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <div><Label htmlFor="filterStatus">Status</Label><select id="filterStatus" value={status} onChange={e=>setStatus(e.target.value)} className={selectClass}><option value="">Todos</option>{STATUS_COLUMNS.map(s=><option key={s.label} value={s.label}>{statusLabel(s.label)}</option>)}</select></div>
        <div><Label htmlFor="filterPayment">Pagamento</Label><select id="filterPayment" value={payment} onChange={e=>setPayment(e.target.value)} className={selectClass}><option value="">Todos</option>{['Em aberto','Parcial','Quitado'].map(s=><option key={s}>{s}</option>)}</select></div>
        <div><Label htmlFor="from">De</Label><Input id="from" type="date" value={start} onChange={e=>setStart(e.target.value)} className="h-11"/></div><div><Label htmlFor="to">Até</Label><Input id="to" type="date" value={end} onChange={e=>setEnd(e.target.value)} className="h-11"/></div>
      </div><div className="flex items-center justify-between gap-2"><label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={showAll} onChange={e=>setShowAll(e.target.checked)}/> Incluir entregues e cancelados</label><Button variant="ghost" onClick={()=>{setSearch('');setStatus('');setPayment('');setStart('');setEnd('');setShowAll(false)}}>Limpar</Button></div>
    </CardContent></Card>
    <p className="text-muted-foreground text-xs">{filtered.length} ordens · Ativas ordenadas por previsão dentro de cada coluna.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">{STATUS_COLUMNS.filter(col=>filtered.some(v=>v.status===col.label)||(showAll||!search&&!status&&!payment&&!start&&!end)&&!['Entregue','Cancelado'].includes(col.label)).map(col=><section key={col.label} className="min-w-0 space-y-3"><div className={cn("flex items-center justify-between p-3 rounded-xl border bg-secondary/20 font-bold",col.color)}><div className="flex items-center gap-2"><col.icon className="h-5 w-5"/>{statusLabel(col.label)}</div><Badge variant="secondary">{filtered.filter(v=>v.status===col.label).length}</Badge></div>{filtered.filter(v=>v.status===col.label).map(renderCard)}{!filtered.some(v=>v.status===col.label)&&<div className="border border-dashed rounded-xl text-center p-5 text-muted-foreground text-sm">Nenhum veículo</div>}</section>)}</div>
    {isLoaded&&!filtered.length&&<div className="text-center border border-dashed rounded-xl p-8 text-muted-foreground"><Car className="h-8 w-8 mx-auto mb-3"/>Nenhuma ordem encontrada.</div>}
  </div>
  <Dialog open={!!selection} onOpenChange={open=>{if(!open)setSelected(null)}}><DialogContent className="glass-card max-w-sm"><DialogHeader><DialogTitle>Registrar pagamento</DialogTitle><DialogDescription>{selection?.plate} · Saldo {money(selection?balance(selection):0)}</DialogDescription></DialogHeader><form onSubmit={addPayment} className="space-y-3"><Label htmlFor="payAmount">Valor (R$)</Label><Input id="payAmount" type="number" min=".01" step=".01" required value={amount} onChange={e=>setAmount(e.target.value)}/><Label htmlFor="payMethod">Forma</Label><select id="payMethod" className={selectClass} value={method} onChange={e=>setMethod(e.target.value as PaymentMethod)}>{PAYMENT_METHODS.map(m=><option key={m}>{m}</option>)}</select><Label htmlFor="paymentDate">Data e hora</Label><Input id="paymentDate" type="datetime-local" value={payDate} onChange={e=>setPayDate(e.target.value)} required/>{payError&&<p role="alert" className="text-red-400 text-sm">{payError}</p>}<Button type="button" variant="outline" className="w-full" onClick={()=>setAmount(String(selection?balance(selection):0))}>Quitar saldo</Button><Button disabled={isSaving} className="w-full" type="submit">Salvar pagamento</Button></form></DialogContent></Dialog>
  <Dialog open={!!details} onOpenChange={open=>{if(!open)setHistoryId(null)}}><DialogContent className="glass-card max-w-lg max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>Ordem · {details?.plate}</DialogTitle><DialogDescription>{details?.clientName} · {dateBR(details?.entryDate)}</DialogDescription></DialogHeader>{details&&<div className="space-y-3 text-sm">
    <p>{details.make} {details.model} {details.color} · {statusLabel(details.status)}</p><p><b>Serviços:</b> {details.services.join(', ')}</p>{details.serviceItems?.map(s=><div key={s.id} className="flex justify-between"><span>{s.name}</span><span>{money(s.price)}</span></div>)}<p><b>Total:</b> {money(details.value)} · Desconto {money(details.discount||0)}</p><p><b>Recebido:</b> {money(received(details))} · <b>Saldo:</b> {money(balance(details))}</p>{paymentsFor(details).map(p=><p key={p.id} className="text-muted-foreground">{dateBR(p.date)} · {p.method} · {money(p.amount)}</p>)}
    <p><b>Pedido:</b> {details.customerRequest||'—'}</p><p><b>Condição na entrada:</b> {details.arrivalCondition||'—'}</p><p><b>Avarias:</b> {details.damages.map(d=>d.part+': '+d.type).join('; ')||'—'}</p><p><b>Observações internas:</b> {details.observations||'—'}</p><p><b>Observações do veículo:</b> {details.vehicleNotes||'—'}</p>
    {[['Antes',details.beforePhotos||[]],['Depois',details.afterPhotos||[]]].map(([label,photos])=><div key={label as string}><p className="font-bold">{label as string}</p><div className="grid grid-cols-2 gap-2">{(photos as string[]).map((src,i)=><img key={i} src={src} alt={(label as string)+' '+(i+1)} className="rounded-lg w-full"/>)}</div></div>)}
    <Button className="w-full" asChild><Link href={'/vehicles/new?edit='+encodeURIComponent(details.id)}>Editar ordem</Link></Button><Button variant="outline" className="w-full" asChild><Link href={'/vehicles/new?plate='+encodeURIComponent(details.plate)}>Nova ordem deste veículo</Link></Button>
  </div>}</DialogContent></Dialog>
  <Dialog open={!!copyFallback} onOpenChange={open=>{if(!open)setCopyFallback('')}}><DialogContent><DialogHeader><DialogTitle>Resumo para WhatsApp</DialogTitle></DialogHeader><textarea aria-label="Resumo" readOnly className="w-full rounded-xl bg-secondary p-3 min-h-48" value={copyFallback}/></DialogContent></Dialog>
  </AppLayout>;
}
