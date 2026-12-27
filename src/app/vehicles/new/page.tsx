"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { ArrowLeft, Car, User, ListChecks, AlertTriangle, ChevronRight, ClipboardList, Search, Plus, Trash2, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import { VehicleCategory, VehicleEntry, VehicleStatus, PaymentMethod, ServiceSnapshot } from '@/lib/types';
import { phoneKey, balance, cents, dateBR, dateTimeInput, formatPlate, historyFor, isActive, money, normalizePlate, paymentsFor, received, statusLabel, sumServices, totalFor, validPlate } from '@/lib/order-utils';
import { OrderPhotos } from '@/components/order-photos';
import { cn } from '@/lib/utils';
import { reservationConflicts,qualityPending } from '@/lib/operations';

const DAMAGE_PARTS = ['Capô','Para-choque Dianteiro','Teto','Porta Dianteira Esq.','Porta Traseira Esq.','Para-lama Dianteiro Esq.','Para-lama Traseiro Esq.','Porta Dianteira Dir.','Porta Traseira Dir.','Para-lama Dianteiro Dir.','Para-lama Traseiro Dir.','Tampa Porta-malas','Para-choque Traseiro','Interior','Parabrisa'];
const CATEGORIES: VehicleCategory[] = ['Hatch','Sedan','SUV','Caminhonete','Moto'];
const METHODS: PaymentMethod[] = ['Pix','Espécie','Crédito','Débito','Outro'];
const STATUSES: VehicleStatus[] = ['Agendado','Na Fila','Em Lavagem/Serviço','Pronto para Entrega','Entregue','Cancelado'];
const control = 'bg-secondary/30 h-12 rounded-xl';
const selectClass = 'w-full border border-input bg-secondary/30 h-12 rounded-xl px-3 text-sm';
const makeId = () => crypto.randomUUID();

export default function NewVehiclePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { vehicles, employees, services, company, isLoaded, isSaving, addVehicle, updateVehicle } = useData();
  const [boxId,setBoxId]=useState('');const [step,setStep]=useState(0);const [responsible,setResponsible]=useState('');const [dirty,setDirty]=useState(false);
  const [editing, setEditing] = useState<VehicleEntry | null>(null);
  const [plate, setPlate] = useState('');
  const [found, setFound] = useState(false);
  const [last, setLast] = useState<VehicleEntry | undefined>();
  const [customer, setCustomer] = useState({name:'',phone:'',make:'',model:'',color:'',category:'Hatch' as VehicleCategory,vehicleNotes:''});
  const [items, setItems] = useState<ServiceSnapshot[]>([]);
  const [damages,setDamages] = useState<VehicleEntry['damages']>([]);
  const [discount, setDiscount] = useState('0');
  const [finalPrice,setFinalPrice] = useState('');
  const [legacyValue, setLegacyValue] = useState('');
  const [signal, setSignal] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('Pix');
  const [payDate,setPayDate] = useState('');
  const [beforePhotos,setBeforePhotos] = useState<string[]>([]);
  const [afterPhotos,setAfterPhotos] = useState<string[]>([]);
  const [entry,setEntry] = useState('');
  const [due,setDue] = useState('');
  const [status,setStatus] = useState<VehicleStatus>('Na Fila');
  const [error,setError] = useState('');
  const [initialized,setInitialized] = useState(false);
  const [customName,setCustomName] = useState('');
  const [customPrice,setCustomPrice] = useState('');
  const [customDuration,setCustomDuration] = useState('60');
  const [request,setRequest] = useState('');
  const [condition,setCondition] = useState('');
  const [observations,setObservations] = useState('');
  const legacy = !!editing && !editing.serviceItems;
  const total = legacy ? Number(legacyValue || 0) : finalPrice.trim()!=="" ? Number(finalPrice) : totalFor(items, Number(discount || 0));
  const existingPayments = editing ? (editing.payments||paymentsFor(editing)) : [];
  const alreadyReceived = editing ? received(editing) : 0;
  const signalAmount = Number(signal || 0);
  const paid = (cents(alreadyReceived)+cents(signalAmount))/100;
  const setField = (field: keyof typeof customer, value: string) => setCustomer(c=>({...c,[field]:value}));
  const prefill = (v: VehicleEntry) => setCustomer({name:v.clientName,phone:v.clientPhone,make:v.make,model:v.model,color:v.color||'',category:v.category,vehicleNotes:v.vehicleNotes||''});

  useEffect(()=>{
    if(!isLoaded || initialized) return;
    const id = new URLSearchParams(window.location.search).get('edit');
    const v = id ? vehicles.find(v=>v.id===id) : undefined;
    if(id && !v) {setError('Ordem não localizada. Volte ao fluxo para pesquisar novamente.');setInitialized(true);return}
    setEntry(dateTimeInput());setPayDate(dateTimeInput()); setInitialized(true);
    if(v){
      setEditing(v);setBoxId(v.boxId||'');setStep(2);setResponsible(v.responsibleId||''); setPlate(formatPlate(v.plate)); setFound(true); prefill(v);
      setItems(v.serviceItems||[]);setLegacyValue(String(v.value));setDiscount(String(v.discount||0));if(v.manualTotal||v.serviceItems&&cents(v.value)!==cents(totalFor(v.serviceItems,v.discount||0)))setFinalPrice(String(v.value));
      setDamages(v.damages||[]);setBeforePhotos(v.beforePhotos||[]);setAfterPhotos(v.afterPhotos||[]);
      setEntry(dateTimeInput(new Date(v.entryDate)));setDue(v.dueDate?dateTimeInput(new Date(v.dueDate)):'');
      setStatus(v.status);setRequest(v.customerRequest||'');setCondition(v.arrivalCondition||'');setObservations(v.observations||'');
    } else {
      const p = new URLSearchParams(window.location.search).get('plate');
      if(p){setPlate(formatPlate(p));const existing=historyFor(vehicles,p)[0];setLast(existing);if(existing)prefill(existing);setFound(validPlate(p));}const box=new URLSearchParams(window.location.search).get('box');if(box)setBoxId(box);const scheduled=new URLSearchParams(window.location.search).get('date');if(scheduled&&/^\d{4}-\d{2}-\d{2}$/.test(scheduled)){setEntry(scheduled+'T09:00');setStatus('Agendado');}
    }
  },[isLoaded,initialized,vehicles]);

  function lookup() {
    setError('');
    if(!validPlate(plate)) {setError('Digite uma placa válida: ABC-1234 ou ABC1D23.');return}
    const v = historyFor(vehicles,plate)[0]; setLast(v); if(v) prefill(v);
    else setCustomer({name:'',phone:'',make:'',model:'',color:'',category:'Hatch',vehicleNotes:''});
    setPlate(formatPlate(plate));setFound(true);setStep(0);
  }
  function toggle(service: typeof services[number]) {
    setDirty(true);setItems(prev=>prev.some(i=>i.id===service.id)?prev.filter(i=>i.id!==service.id):[...prev,{id:service.id,name:service.name,price:service.price,durationMinutes:service.durationMinutes}]);
  }
  function addCustom(){
    if(!customName.trim() || !customPrice.trim() || !Number.isFinite(Number(customPrice)) || Number(customPrice)<0 || !Number.isFinite(Number(customDuration)) || Number(customDuration)<1){setError('Informe nome, preço e duração válidos do serviço avulso.');return}
    setDirty(true);setItems(prev=>[...prev,{id:makeId(),name:customName.trim(),price:Number(customPrice),durationMinutes:Number(customDuration)}]);
    setCustomName('');setCustomPrice('');setError('');
  }
  async function save(e: React.FormEvent<HTMLFormElement>){
    e.preventDefault();setError('');if(step!==2){go(step+1);return;}
    const fail=(message:string)=>{setError(message);toast({variant:'destructive',title:message})};
    if(!found||!validPlate(plate)||!customer.name.trim()||!customer.phone.trim())return fail('Informe a placa, nome e telefone do cliente.');
    if(!editing && vehicles.some(v=>normalizePlate(v.plate)===normalizePlate(plate)&&isActive(v)))return fail('Já existe uma ordem ativa para esta placa. Edite a ordem no fluxo.');
    if(!entry||!Number.isFinite(new Date(entry).getTime())||(due&&new Date(due)<new Date(entry)))return fail('A previsão deve ser posterior à entrada.');
    if(!legacy && (!items.length || items.some(s=>!s.name.trim()||!Number.isFinite(s.price)||s.price<0)||!Number.isFinite(Number(discount))||Number(discount)<0||cents(Number(discount))>cents(sumServices(items))))return fail('Revise os serviços, valores e desconto.');
    if(!Number.isFinite(total)||total<0||!Number.isFinite(signalAmount)||signalAmount<0||cents(paid)>cents(total))return fail('O pagamento não pode ultrapassar o total da ordem.');
    if(signalAmount>0&&(!payDate||!Number.isFinite(new Date(payDate).getTime())))return fail('Informe a data do pagamento.');
    const now=new Date().toISOString();
    const entryISO=editing&&entry===dateTimeInput(new Date(editing.entryDate))?editing.entryDate:new Date(entry).toISOString();const dueISO=due?(editing?.dueDate&&due===dateTimeInput(new Date(editing.dueDate))?editing.dueDate:new Date(due).toISOString()):undefined;
    const newPayments=[...existingPayments,...(signalAmount>0?[{id:makeId(),amount:cents(signalAmount)/100,method,date:new Date(payDate).toISOString()}]:[])];
    const v:VehicleEntry={
      ...(editing||{}), id:editing?.id||makeId(),plate:formatPlate(plate),clientName:customer.name.trim(),clientPhone:customer.phone.trim(),
      make:customer.make.trim(),model:customer.model.trim(),category:customer.category,color:customer.color.trim(),vehicleNotes:customer.vehicleNotes.trim(),
      services:legacy?editing!.services:items.map(s=>s.name),serviceItems:legacy?undefined:items,discount:legacy?editing!.discount:Number(discount||0),manualTotal:legacy?editing!.manualTotal:finalPrice.trim()!=="" ,value:total,
      status,entryDate:entryISO,dueDate:dueISO,lastStatusUpdate:editing?.status===status?editing.lastStatusUpdate:now,
      boxId:boxId||undefined,plannedStart:status==='Agendado'?entryISO:editing?.plannedStart,appointmentConfirmedAt:editing?.status==='Agendado'&&editing.entryDate!==entryISO?undefined:editing?.appointmentConfirmedAt,responsibleId:responsible||undefined,damages,customerRequest:request,arrivalCondition:condition,observations,beforePhotos,afterPhotos,payments:newPayments,
      paymentMethod:newPayments.length?newPayments.filter(p=>!p.voidedAt).at(-1)?.method:undefined,
    };
    const reasons:string[]=[];
    const ask=(message:string)=>{const answer=prompt(message)?.trim();if(!answer)return false;reasons.push(answer);return true};
    if(editing&&editing.status!==status&&['Pronto para Entrega','Entregue'].includes(status)&&qualityPending(v).length&&!ask('Existem itens críticos pendentes no checklist. Informe justificativa para liberar ou cancele e confira a vistoria.'))return;
    if(editing?.quoteId&&(editing.value!==v.value||JSON.stringify(editing.serviceItems)!==JSON.stringify(v.serviceItems))&&!ask('Informe a aprovação do cliente para a mudança de escopo ou valor:'))return;
    const bookingChanged=!editing||['entryDate','dueDate','boxId','responsibleId','plannedStart'].some(k=>editing[k as keyof VehicleEntry]!==v[k as keyof VehicleEntry]);
    const conflicts=bookingChanged?reservationConflicts(v,vehicles):[];
    if(conflicts.length&&!ask('Conflito com '+conflicts.map(x=>x.plate).join(', ')+'. Informe um motivo para autorizar a exceção ou cancele e ajuste o horário.'))return;
    if(!(editing?await updateVehicle(v.id,v,editing,reasons.join(' | ')||undefined):await addVehicle(v,reasons.join(' | ')||undefined)))return fail("Não foi possível confirmar a gravação. Confira o aviso de sincronização no painel.");
    setDirty(false);toast({title:editing?'Ordem atualizada':'Check-in realizado',description:'Ordem registrada com sucesso.'});router.push('/flow');
  }

  useEffect(()=>{if(!dirty)return;const hold=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};window.addEventListener('beforeunload',hold);return()=>window.removeEventListener('beforeunload',hold)},[dirty]);
  const abandon=()=>{if(!dirty||confirm('Sair sem salvar as alterações desta ordem?'))router.push('/flow')};
  const go=(next:number)=>{setError('');if(next>step&&(!customer.name.trim()||!customer.phone.trim())){setError('Informe o nome e telefone do cliente.');setStep(0);return}if(next===2&&!legacy&&!items.length){setError('Escolha ao menos um serviço.');setStep(1);return}setStep(next);window.scrollTo({top:0,behavior:'instant'});};
  const suggestDue=()=>{const minutes=items.reduce((n,i)=>n+(i.durationMinutes||0),0);if(minutes&&entry&&Number.isFinite(new Date(entry).getTime()))setDue(dateTimeInput(new Date(new Date(entry).getTime()+minutes*60000)));};
  return <AppLayout mobileTask={found}><div className="order-mobile max-w-5xl mx-auto space-y-3 lg:space-y-6">
    <header>{found&&<button type="button" className="lg:hidden flex items-center gap-1.5 min-h-11 text-sm text-muted-foreground" onClick={abandon}><ArrowLeft className="w-4 h-4"/> Voltar ao pátio</button>}<h1 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight">{editing?'Editar':'Nova'} <span className="text-primary">ordem de serviço</span></h1><p className="text-xs lg:text-sm text-muted-foreground">Identifique, combine e revise.</p></header>
    <Card className={cn("glass-card",found&&"hidden")}><CardHeader className="p-4 lg:p-6"><CardTitle className="flex items-center gap-2"><Car className="h-5 w-5 text-primary"/> Localizar veículo</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-3">
      <Label htmlFor="plate">Placa (antiga ou Mercosul)</Label><div className="flex flex-col sm:flex-row gap-2">
      <Input id="plate" value={plate} onChange={e=>{setPlate(e.target.value.toUpperCase().slice(0,8));setFound(false);setLast(undefined);setStep(0)}} disabled={!!editing} maxLength={8} placeholder="ABC-1234 ou ABC1D23" className="h-14 bg-secondary/30 uppercase font-black tracking-widest text-2xl text-center" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();lookup()}}}/>
      {!editing&&<Button type="button" className="h-14" disabled={!isLoaded} onClick={lookup}><Search className="mr-2 h-4 w-4"/> Localizar / cadastrar</Button>}</div>
      {found&&!editing&&<div className="rounded-xl bg-primary/10 p-3 text-sm">{last?<><p className="font-semibold">Veículo encontrado · Último atendimento</p><p>{dateBR(last.entryDate)} · {last.services.join(', ')} · {money(last.value)} · Saldo {money(balance(last))}</p>{isActive(last)?<a className="text-primary underline" href={'/vehicles/new?edit='+encodeURIComponent(last.id)}>Editar ordem ativa</a>:<Link className="text-primary underline" href={'/flow?plate='+encodeURIComponent(last.plate)}>Ver histórico completo</Link>}</>:'Veículo novo. Preencha nome e telefone para registrar a chegada.'}</div>}
      {!editing&&<Button asChild variant="outline" className="w-full h-11"><Link href="/quotes">Consultar orçamentos aprovados</Link></Button>}
      {error&&!found&&<p role="alert" className="text-red-400 text-sm">{error}</p>}
    </CardContent></Card>
    {found&&<form noValidate onSubmit={save} onChange={()=>setDirty(true)} className="space-y-3 lg:space-y-4 pb-16 lg:pb-12">
      <div className="flex items-center justify-between gap-2 text-sm"><span className="font-bold text-blue-400">{formatPlate(plate)} {!editing&&<button type="button" className="ml-1 text-xs text-muted-foreground underline" onClick={()=>{if(dirty&&!confirm('Trocar a placa e os dados do cliente?'))return;setFound(false);setStep(0)}}>Trocar placa</button>}</span><span className="text-muted-foreground">{editing?'Editando OS':'Nova OS'} · {step+1}/3</span></div>
      {last&&step===0&&<div className="rounded-lg bg-primary/10 p-3 text-xs space-y-1"><b>Último atendimento</b><p>{dateBR(last.entryDate)} · {last.services.join(", ")} · {money(last.value)}</p>{isActive(last)&&<Link className="text-blue-400 underline" href={'/vehicles/new?edit='+last.id}>Editar ordem ativa</Link>}</div>}<nav className="grid grid-cols-3 gap-2" aria-label="Etapas da ordem">{['1 Cliente','2 Serviços','3 Revisão'].map((label,i)=><Button key={label} type="button" variant={step===i?'default':'outline'} className="h-11 text-xs md:text-sm px-1.5" aria-current={step===i?'step':undefined} onClick={e=>{e.preventDefault();go(i)}}>{label}</Button>)}</nav>
      <div className={cn("space-y-4",step===0?'block':'hidden')}>
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="flex gap-2 items-center text-lg"><User className="text-primary h-5 w-5"/> Cliente e veículo</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-3">
          {!editing&&!last&&vehicles.length>0&&<div className="space-y-1"><Label htmlFor="existingClient">Cliente já cadastrado (opcional)</Label><select id="existingClient" className={selectClass} defaultValue="" onChange={e=>{const previous=vehicles.find(v=>v.id===e.target.value);if(previous)setCustomer(c=>({...c,name:previous.clientName,phone:previous.clientPhone}))}}><option value="">Novo cliente</option>{Array.from(new Map([...vehicles].sort((a,b)=>a.entryDate.localeCompare(b.entryDate)).map(v=>[phoneKey(v.clientPhone),v])).values()).map(v=><option key={v.id} value={v.id}>{v.clientName} · {v.clientPhone}</option>)}</select></div>}
          <Label htmlFor="clientName">Nome do cliente</Label><Input id="clientName" autoComplete="name" enterKeyHint="next" required value={customer.name} onChange={e=>setField('name',e.target.value)} className={control}/>
          <Label htmlFor="clientPhone">Telefone / WhatsApp</Label><Input id="clientPhone" type="tel" autoComplete="tel" inputMode="tel" enterKeyHint="done" required value={customer.phone} onChange={e=>setField('phone',e.target.value)} className={control}/>
          <details open={!!editing}><summary className="cursor-pointer flex items-center min-h-11 text-sm text-primary py-2">Dados complementares</summary><div className="space-y-2">
          <Label htmlFor="make">Marca</Label><Input id="make" value={customer.make} onChange={e=>setField('make',e.target.value)}/>
          <Label htmlFor="model">Modelo</Label><Input id="model" value={customer.model} onChange={e=>setField('model',e.target.value)}/>
          <Label htmlFor="color">Cor</Label><Input id="color" value={customer.color} onChange={e=>setField('color',e.target.value)}/>
          <Label htmlFor="category">Categoria</Label><select id="category" className={selectClass} value={customer.category} onChange={e=>setField('category',e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
          <Label htmlFor="vehicleNotes">Observações permanentes do veículo</Label><Textarea id="vehicleNotes" value={customer.vehicleNotes} onChange={e=>setField('vehicleNotes',e.target.value)}/></div></details>
        </CardContent></Card>
</div>
      <div className={cn("space-y-4",step===1?'block':'hidden')}>
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg flex items-center gap-2"><ListChecks className="h-5 w-5 text-primary"/> Serviços combinados</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-4">
          {legacy?<div className="space-y-2"><p className="text-muted-foreground text-sm">Ordem anterior à atualização. Os preços individuais não foram registrados.</p><p>{editing!.services.join(', ')}</p><Label htmlFor="legacyValue">Valor total registrado</Label><Input id="legacyValue" type="number" inputMode="decimal" min="0" step="0.01" value={legacyValue} onChange={e=>setLegacyValue(e.target.value)}/></div>:<>
          <div className="grid grid-cols-2 gap-2">{services.filter(s=>s.active!==false).map(s=><button key={s.id} type="button" aria-pressed={items.some(i=>i.id===s.id)} onClick={()=>toggle(s)} className={cn("p-2.5 lg:p-3 min-h-[68px] rounded-xl text-left border transition-colors",items.some(i=>i.id===s.id)?"bg-primary border-primary text-white":"bg-secondary/30 border-white/5")}><span className="block font-semibold text-sm">{s.name}</span><span className="text-xs">{money(s.price)}{s.durationMinutes?' · '+s.durationMinutes+' min':''}</span></button>)}</div>
          {items.map((s,i)=><div key={s.id} className="flex gap-2 items-center p-2 bg-secondary/20 rounded-xl"><div className="flex-1 min-w-0"><b className="text-sm break-words">{s.name}</b><p className="text-xs text-muted-foreground">{s.durationMinutes?s.durationMinutes+' min':''}</p></div><Input type="number" aria-label={'Preço de '+s.name} min="0" step="0.01" className="w-24 h-11" inputMode="decimal" value={s.price} onChange={e=>setItems(prev=>prev.map((v,j)=>i===j?{...v,price:Number(e.target.value)}:v))}/><Button type="button" variant="ghost" size="icon" aria-label={'Remover '+s.name} onClick={()=>setItems(prev=>prev.filter((_,j)=>i!==j))}><Trash2 className="h-4 w-4"/></Button></div>)}
          <details><summary className="cursor-pointer flex items-center min-h-11 text-sm text-primary">Adicionar serviço avulso</summary><div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3"><Input aria-label="Nome do avulso" placeholder="Nome" value={customName} onChange={e=>setCustomName(e.target.value)}/><Input aria-label="Preço do avulso" type="number" inputMode="decimal" min="0" step="0.01" placeholder="R$" value={customPrice} onChange={e=>setCustomPrice(e.target.value)}/><Input aria-label="Duração do avulso em minutos" type="number" min="1" value={customDuration} onChange={e=>setCustomDuration(e.target.value)}/><Button type="button" variant="outline" onClick={addCustom}><Plus className="mr-1 h-4 w-4"/> Adicionar</Button></div></details>
          <div className="flex justify-between text-sm"><span>Subtotal</span><b>{money(sumServices(items))}</b></div><Label htmlFor="discount">Desconto (R$)</Label><Input id="discount" type="number" inputMode="decimal" min="0" step="0.01" value={discount} onChange={e=>setDiscount(e.target.value)}/>
          <Label htmlFor="finalPrice">Ajuste de valor final (opcional)</Label><Input id="finalPrice" type="number" inputMode="decimal" min="0" step="0.01" value={finalPrice} onChange={e=>setFinalPrice(e.target.value)} placeholder={String(totalFor(items,Number(discount||0)))}/><p className="text-xs text-muted-foreground">Mantém o ajuste manual do EsteticaPro. Vazio usa o total calculado.</p><div className="text-right text-2xl text-accent font-black">{money(total)}</div></>}
        </CardContent></Card>
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg">Entrada e entrega</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-3">
          <Label htmlFor="entry">Data e hora da entrada</Label><Input id="entry" type="datetime-local" required value={entry} onChange={e=>setEntry(e.target.value)} className={control}/>
          <Label htmlFor="due">Previsão de entrega</Label><Input id="due" type="datetime-local" value={due} onChange={e=>setDue(e.target.value)} className={control}/>
          <Label htmlFor="status">Situação</Label><select id="status" value={status} onChange={e=>setStatus(e.target.value as VehicleStatus)} className={selectClass}>{STATUSES.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select>
          <Button type="button" variant="outline" size="sm" className="w-full" onClick={suggestDue}>Sugerir prazo pela duração</Button>
          <Label htmlFor="boxId">Box de atendimento (opcional)</Label><select id="boxId" className={selectClass} value={boxId} onChange={e=>setBoxId(e.target.value)}><option value="">Sem box</option>{(company.boxes||[]).filter(b=>b.active||b.id===boxId).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select><Label htmlFor="responsible">Responsável (opcional)</Label><select id="responsible" className={selectClass} value={responsible} onChange={e=>setResponsible(e.target.value)}><option value="">Sem responsável</option>{employees.filter(e=>e.active!==false||e.id===responsible).map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select>
        </CardContent></Card>
<details className="glass-card rounded-xl p-3"><summary className="font-semibold cursor-pointer min-h-11 flex items-center">Detalhes opcionais · avarias, observações e fotos</summary><div className="space-y-3 mt-3">
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-400"/> Condição na entrada</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-4">
          <div className="grid grid-cols-2 gap-2">{DAMAGE_PARTS.map(part=><div key={part} className="flex items-center gap-2 text-xs min-h-11"><Checkbox id={'damage-'+part} checked={damages.some(d=>d.part===part)} onCheckedChange={()=>setDamages(prev=>prev.some(d=>d.part===part)?prev.filter(d=>d.part!==part):[...prev,{part,type:'Avaria registrada'}])}/><label htmlFor={'damage-'+part}>{part}</label></div>)}</div>
          <Label htmlFor="condition">Detalhes de riscos, avarias e itens deixados</Label><Textarea id="condition" value={condition} onChange={e=>setCondition(e.target.value)}/>
        </CardContent></Card>
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg flex items-center gap-2"><ClipboardList className="h-5 w-5 text-primary"/> Anotações</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-3">
          <Label htmlFor="request">Pedido do cliente</Label><Textarea id="request" value={request} onChange={e=>setRequest(e.target.value)}/>
          <Label htmlFor="observations">Observações internas</Label><Textarea id="observations" value={observations} onChange={e=>setObservations(e.target.value)}/>
          <p className="text-xs text-muted-foreground">Estas anotações não entram no resumo para WhatsApp.</p>
        </CardContent></Card>
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg">Registro fotográfico</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 grid grid-cols-1 sm:grid-cols-2 gap-4"><OrderPhotos label="Antes" photos={beforePhotos} onChange={p=>{setBeforePhotos(p);setDirty(true)}}/><OrderPhotos label="Depois" photos={afterPhotos} onChange={p=>{setAfterPhotos(p);setDirty(true)}}/></CardContent></Card>
</div></details></div>
      <div className={cn("space-y-4",step===2?'block':'hidden')}>
       <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg">Resumo da ordem</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-2 text-sm"><p className="font-semibold">{customer.name} · {plate}</p><p className="text-muted-foreground">{legacy?editing?.services.join(', '):items.map(i=>i.name).join(', ')||'Nenhum serviço'}</p><p>Previsão: {due&&Number.isFinite(new Date(due).getTime())?dateBR(new Date(due).toISOString()):'Não informada'}</p><div className="flex justify-between border-t border-border pt-2"><span>Total</span><strong className="money">{money(total)}</strong></div><div className="flex gap-2 flex-wrap"><Button type="button" size="sm" variant="outline" onClick={()=>go(1)}>Revisar serviços</Button>{editing&&<Button asChild size="sm" variant="outline"><Link href={'/receipt?id='+editing.id}>Ver comprovante</Link></Button>}{editing&&<Button asChild size="sm" variant="outline"><Link href={'/operations?id='+encodeURIComponent(editing.id)}>Vistoria e tempo</Link></Button>}</div></CardContent></Card>
        <Card className="glass-card"><CardHeader className="p-4 lg:p-6"><CardTitle className="text-lg flex items-center gap-2"><Wallet className="h-5 w-5 text-primary"/> Pagamento</CardTitle></CardHeader><CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-3">
          <Label htmlFor="signal">{editing?'Registrar novo pagamento':'Sinal (opcional)'}</Label><Input id="signal" type="number" inputMode="decimal" min="0" step="0.01" value={signal} onChange={e=>setSignal(e.target.value)} placeholder="0,00"/>
          <Label htmlFor="method">Forma de pagamento</Label><select id="method" className={selectClass} value={method} onChange={e=>setMethod(e.target.value as PaymentMethod)}>{METHODS.map(m=><option key={m}>{m}</option>)}</select>
          {signalAmount>0&&<><Label htmlFor="payDate">Data e hora do pagamento</Label><Input id="payDate" type="datetime-local" value={payDate} onChange={e=>setPayDate(e.target.value)} required/></>}
          {existingPayments.map(p=><div key={p.id} className="text-xs border-b border-border pb-2"><div className="flex justify-between"><span>{p.method} · {dateBR(p.date)}</span><span className={p.voidedAt?"line-through":""}>{money(p.amount)}</span></div>{p.voidedAt&&<p className="text-muted-foreground">Cancelado: {p.voidReason}</p>}</div>)}
          <div className="border-t pt-3 space-y-2 text-sm"><div className="flex justify-between"><span>Total</span><b>{money(total)}</b></div><div className="flex justify-between"><span>Recebido</span><b className="text-emerald-400">{money(paid)}</b></div><div className="flex justify-between"><span>Em aberto</span><b className="text-amber-400">{money(Math.max(0,cents(total)-cents(paid))/100)}</b></div></div>
        </CardContent></Card>
</div>
      {error&&<div role="alert" className="p-3 bg-red-500/10 rounded-xl text-red-400">{error}</div>}
      <div className="order-action-bar fixed lg:sticky bottom-0 left-0 lg:left-auto right-0 z-40 border-t border-border bg-card/95 px-3 py-2.5 flex gap-2 items-center backdrop-blur">
        {step>0&&<Button type="button" variant="outline" className="h-12" onClick={e=>{e.preventDefault();go(step-1)}}>Voltar</Button>}
        <div className="min-w-0 flex-1 font-bold money text-sm">{money(total)}<p className="text-xs font-normal text-muted-foreground">Total combinado</p></div>
        {step<2?<Button key="continue" type="button" className="h-12" onClick={e=>{e.preventDefault();go(step+1)}}>Continuar <ChevronRight className="w-4 h-4 ml-1"/></Button>:<Button key="save" disabled={isSaving} type="submit" className="h-12">{isSaving?'Salvando…':editing?'Salvar alterações':'Salvar OS'}</Button>}
      </div>
    </form>}
  </div></AppLayout>;
}
