"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { VehicleEntry, Employee, ServiceType, CompanySettings, AttendanceRecord, ExpenseRecord, Quote, WorkBox } from '@/lib/types';
import { MOCK_COMPANY } from '@/lib/mock-data';
import { localDemo, supabase } from '@/lib/supabase-client';
import { OperationError, initialOperational, operationalChange, reservationConflicts, reconcileInspection, appendEvent, checkQuote, quoteOrder, quoteTransition } from '@/lib/operations';
import { Backup, parseBackup, restoreBackup } from '@/lib/backup';

type Workspace = Omit<Backup,'format'>;
type SavedWorkspace = Workspace & { revision: number };
type Mutator = (current: Workspace) => Workspace;
const INITIAL_SERVICES: ServiceType[] = [
  { id: 's1', name: 'Lavagem Simples', price: 50, durationMinutes: 60 },
  { id: 's2', name: 'Lavagem Detalhada', price: 150, durationMinutes: 90 },
  { id: 's3', name: 'Polimento', price: 450, durationMinutes: 240 },
  { id: 's4', name: 'Higienização Interna', price: 250, durationMinutes: 120 },
  { id: 's5', name: 'Vitrificação', price: 1200, durationMinutes: 360 },
  { id: 's6', name: 'Limpeza de Motor', price: 100 },
];
const EMPTY: Workspace = {vehicles:[],employees:[],services:INITIAL_SERVICES,company:{...MOCK_COMPANY,name:'Minha estética',phone:''}};
const columns='revision,vehicles,employees,services,company';
function readLocal():Workspace {
  const read=<T,>(name:string, fallback:T):T=>{const s=localStorage.getItem(name);return s?JSON.parse(s):fallback};
  return {vehicles:read('esteticapro_vehicles',[]),employees:read('esteticapro_employees',[]),services:read('esteticapro_services',INITIAL_SERVICES),company:read('esteticapro_company',EMPTY.company)};
}
function validated(data:Workspace): Workspace {
  const {vehicles,employees,services,company} = parseBackup(JSON.stringify({format:'esteticapro-backup-v1',...data}));
  return {vehicles,employees,services,company};
}
interface DataContextType extends Workspace {
  lastSynced: string; isLoaded:boolean; authReady:boolean; session:Session|null; cloud:boolean; demo:boolean; isSaving:boolean; error:string; localImportAvailable:boolean;
  reload:()=>Promise<boolean>;
  signOut:()=>Promise<boolean>;
  importLocal:()=>Promise<boolean>;
  importBackup:(backup:Backup)=>Promise<boolean>;
  addVehicle:(v:VehicleEntry,reason?:string)=>Promise<boolean>;
  updateVehicle:(id:string,updates:Partial<VehicleEntry>,expected?:VehicleEntry,reason?:string)=>Promise<boolean>;
  saveQuote:(quote:Quote,expected?:Quote)=>Promise<boolean>;
  reviseQuote:(previous:Quote,next:Quote)=>Promise<boolean>;
  changeQuote:(quote:Quote,status:Quote['status'],note?:string)=>Promise<boolean>;
  convertQuote:(quote:Quote,orderId:string,reason?:string)=>Promise<boolean>;
  saveBox:(box:WorkBox)=>Promise<boolean>;
  deleteVehicle:(id:string)=>Promise<boolean>;
  addEmployee:(e:Employee)=>Promise<boolean>;
  updateEmployee:(id:string,updates:Partial<Employee>)=>Promise<boolean>;
  deleteEmployee:(id:string)=>Promise<boolean>;
  addService:(s:ServiceType)=>Promise<boolean>;
  updateService:(id:string,updates:Partial<ServiceType>)=>Promise<boolean>;
  deleteService:(id:string)=>Promise<boolean>;
  updateCompany:(updates:Partial<CompanySettings>)=>Promise<boolean>;
  addExpense:(expense:ExpenseRecord)=>Promise<boolean>;
  voidExpense:(id:string,reason:string)=>Promise<boolean>;
  toggleAttendance:(employeeId:string,date:string)=>Promise<boolean>;
  updatePaymentStatus:(employeeId:string,date:string,status:'Pendente'|'Pago')=>Promise<boolean>;
  payAllAttendance:(employeeId:string)=>Promise<boolean>;
}
const DataContext=createContext<DataContextType|undefined>(undefined);

export function DataProvider({children}:{children:React.ReactNode}) {
  const [data,setData]=useState<Workspace>(EMPTY);
  const [isLoaded,setLoaded]=useState(false),[authReady,setAuthReady]=useState(false);
  const [session,setSession]=useState<Session|null>(null);
  const [isSaving,setSaving]=useState(false),[error,setError]=useState('');
  const [lastSynced,setLastSynced]=useState('');
  const [localImportAvailable,setLocalImportAvailable]=useState(false);
  const current=useRef<SavedWorkspace>({...EMPTY,revision:0});
  const generation=useRef(0), lock=useRef(false), owner=useRef<string|null>(null);
  const synced=useRef(false);
  const uid=session?.user.id||null;

  function install(row:SavedWorkspace) {
    const safe=validated(row); current.current={...safe,revision:Number(row.revision)};
    setData(safe);setLoaded(true);synced.current=true;setLastSynced(new Date().toISOString());
  }
  useEffect(()=>{
    if(localDemo){setAuthReady(true);return}
    if(!supabase){setError('O banco Supabase ainda não foi configurado.');setAuthReady(true);return}
    let alive=true;
    supabase.auth.getSession().then(({data,error})=>{if(alive){if(error)setError('Não foi possível verificar a sessão.');setSession(data.session);setAuthReady(true)}});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{if(alive){const nextOwner=next?.user.id||null;if(owner.current!==nextOwner){++generation.current;owner.current=nextOwner;synced.current=false;setLoaded(false);setData(EMPTY)}setSession(next);setAuthReady(true)}});
    return ()=>{alive=false;subscription.unsubscribe()};
  },[]);

  async function load(forOwner:string|null){
    if(lock.current)return false;
    const stamp=++generation.current;
    setError('');
    try {
      if(localDemo) { const data=validated(readLocal()); if(stamp===generation.current)install({...data,revision:0});return true }
      if(!supabase||!forOwner)return false;
      let {data:row,error:readError}=await supabase.from('esteticapro_workspaces').select(columns).eq('owner_id',forOwner).maybeSingle();
      if(readError)throw readError;
      if(!row){
        const result=await supabase.from('esteticapro_workspaces').insert({owner_id:forOwner,...EMPTY}).select(columns).single();
        if(result.error){
          // A second device may have created the workspace at the same moment.
          if(result.error.code!=='23505')throw result.error;
          const again=await supabase.from('esteticapro_workspaces').select(columns).eq('owner_id',forOwner).single();if(again.error)throw again.error;
          row=again.data;
        }else row=result.data;
      }
      if(stamp!==generation.current||owner.current!==forOwner)return false;
      install(row as SavedWorkspace);
      setLocalImportAvailable(['esteticapro_vehicles','esteticapro_employees','esteticapro_services','esteticapro_company'].some(k=>localStorage.getItem(k)!==null));
      return true;
    }catch{
      if(stamp===generation.current){setError('Não foi possível carregar o banco. Verifique a conexão e tente novamente.');if(!synced.current)setLoaded(false);}
      return false;
    }
  }

  useEffect(()=>{
    if(!authReady)return;
    owner.current=uid;
    if(!localDemo&&!uid){setLoaded(false);synced.current=false;setData(EMPTY);return}
    setLoaded(false);void load(uid);
  },[uid,authReady]);

  async function save(mutate:Mutator,expected?:VehicleEntry):Promise<boolean>{
    if(!isLoaded||!synced.current||lock.current)return false;
    const stamp=generation.current, forOwner=owner.current;
    if(expected&&JSON.stringify(current.current.vehicles.find(v=>v.id===expected.id))!==JSON.stringify(expected)){
      setError('Esta ordem foi atualizada. Reabra a ordem antes de salvar.');return false;
    }
    lock.current=true;setSaving(true);setError('');
    try {
      const old=current.current;
      const next=validated(mutate({vehicles:old.vehicles,services:old.services,employees:old.employees,company:old.company}));
      if(localDemo){
        restoreBackup({format:'esteticapro-backup-v1',...next},localStorage);
        if(stamp!==generation.current)return false;
        install({...next,revision:old.revision+1});return true;
      }
      if(!supabase||!forOwner)return false;
      const {data:row,error:writeError}=await supabase.from('esteticapro_workspaces')
        .update({...next,revision:old.revision+1,updated_at:new Date().toISOString()})
        .eq('owner_id',forOwner).eq('revision',old.revision).select(columns).maybeSingle();
      if(writeError) throw writeError;
      if(stamp!==generation.current||owner.current!==forOwner)return false;
      if(!row){setError('Dados alterados em outro dispositivo. Atualize o painel e repita a alteração. Nada foi sobrescrito.');return false}
      install(row as SavedWorkspace);return true;
    }catch(e){
      if(stamp===generation.current)setError(e instanceof OperationError?e.message:'Não foi possível salvar. Sua alteração não foi confirmada; verifique a conexão e tente novamente.');
      return false;
    }finally{lock.current=false;setSaving(false)}
  }
  async function signOut(){
    if(lock.current)return false;
    if(!supabase)return true;
    const {error}=await supabase.auth.signOut();
    if(error){setError('Não foi possível sair da conta.');return false}
    return true;
  }
  const importBackup=(backup:Backup)=>save(()=>({vehicles:backup.vehicles,employees:backup.employees,services:backup.services,company:backup.company}));
  const importLocal=async()=>{try{return await importBackup({format:'esteticapro-backup-v1',...readLocal()})}catch{setError('Os registros locais não puderam ser lidos.');return false}};
  const employeeUpdate=(id:string,f:(e:Employee)=>Employee)=>save(s=>({...s,employees:s.employees.map(e=>e.id===id?f(e):e)}));
  const serviceUpdate=(id:string,f:(s:ServiceType)=>ServiceType)=>save(s=>({...s,services:s.services.map(v=>v.id===id?f(v):v)}));

  return <DataContext.Provider value={{
    ...data, lastSynced, isLoaded, authReady, session, cloud:!!supabase, demo:localDemo, isSaving,error,localImportAvailable,reload:()=>load(owner.current),signOut,importLocal,importBackup,
    addVehicle:(v,reason)=>save(s=>{
      let next=initialOperational(v,new Date().toISOString());
      if(reservationConflicts(next,s.vehicles).length){if(!reason?.trim())throw new OperationError('Horário em conflito com outro veículo no box ou responsável.');next={...next,orderEvents:appendEvent(next,'agenda','Conflito autorizado',new Date().toISOString(),reason.trim())};}
      return {...s,vehicles:[next,...s.vehicles]};
    }),
    updateVehicle:(id,updates,expected,reason)=>save(s=>({...s,vehicles:s.vehicles.map(v=>{
      if(v.id!==id)return v;
      const date=new Date().toISOString();
      let next=operationalChange(v,reconcileInspection(v,{...v,...updates},date),date,reason);
      const changed=['entryDate','dueDate','boxId','responsibleId','plannedStart'].some(k=>v[k as keyof VehicleEntry]!==next[k as keyof VehicleEntry]);
      if(changed){
        // Actual arrival may differ from the booked start; retain booking and flag conflict without blocking receipt.
        const arrival=v.status==='Agendado'&&next.status==='Na Fila';
        if(reservationConflicts(next,s.vehicles).length&&!arrival&&!reason?.trim())throw new OperationError('Horário em conflito com outro veículo no box ou responsável.');
        next={...next,orderEvents:appendEvent(next,'agenda',arrival?'Chegada registrada':'Agenda atualizada',date,reason?.trim())};
      }
      if(v.quoteId&&(v.value!==next.value||JSON.stringify(v.serviceItems)!==JSON.stringify(next.serviceItems))){
        if(!reason?.trim())throw new OperationError('Registre a aprovação do cliente para mudar os serviços ou valores combinados.');
        next={...next,orderEvents:appendEvent(next,'comercial','Combinado revisado',date,reason.trim())};
      }
      return next;
    })}),expected),
    saveQuote:(q,expected)=>save(s=>{
      checkQuote(q);
      const quotes=s.company.quotes||[];
      if(expected){const found=quotes.find(x=>x.id===expected.id);if(JSON.stringify(found)!==JSON.stringify(expected)||found?.status!=='Rascunho'||q.id!==expected.id||q.status!=='Rascunho')throw new OperationError('Orçamento atualizado ou já enviado. Crie uma revisão.');}
      else if(quotes.some(x=>x.id===q.id)||q.status!=='Rascunho')throw new OperationError('Orçamento inválido.');
      return {...s,company:{...s.company,quotes:expected?quotes.map(x=>x.id===q.id?q:x):[q,...quotes]}};
    }),
    reviseQuote:(previous,next)=>save(s=>{
      checkQuote(next);
      const quotes=s.company.quotes||[],found=quotes.find(x=>x.id===previous.id);
      if(JSON.stringify(found)!==JSON.stringify(previous)||!found||['Convertido','Substituído'].includes(found.status)||quotes.some(x=>x.id===next.id||x.number===previous.number&&x.version>previous.version))throw new OperationError('Já existe uma revisão mais recente ou a proposta não pode ser revisada.');
      return {...s,company:{...s.company,quotes:[next,...quotes]}};

    }),
    changeQuote:(q,status,note)=>save(s=>{
      const quotes=s.company.quotes||[],found=quotes.find(x=>x.id===q.id);
      if(JSON.stringify(found)!==JSON.stringify(q))throw new OperationError('Orçamento atualizado. Abra novamente.');
      const date=new Date().toISOString();
      if(status==='Aprovado'&&quotes.some(x=>x.number===q.number&&x.id!==q.id&&(x.status==='Convertido'||x.version>q.version&&x.status==='Aprovado')))throw new OperationError('Uma versão mais recente ou convertida já existe.');
      const next=quoteTransition(q,status,date,note);
      return {...s,company:{...s.company,quotes:quotes.map(x=>x.id===q.id?next:status==='Aprovado'&&x.number===q.number&&x.version<q.version&&['Rascunho','Enviado','Aprovado','Vencido'].includes(x.status)?{...x,status:'Substituído' as const,events:[...x.events,{date,status:'Substituído' as const,note:'Nova versão '+q.version+' aprovada'}]}:x)}};

    }),
    convertQuote:(q,id,reason)=>save(s=>{
      const quotes=s.company.quotes||[],found=quotes.find(x=>x.id===q.id);
      if(JSON.stringify(found)!==JSON.stringify(q))throw new OperationError('Orçamento atualizado. Abra novamente.');
      if(quotes.some(x=>x.number===q.number&&x.status==='Convertido'))throw new OperationError('Uma versão deste orçamento já foi convertida.');
      const date=new Date().toISOString();let v=quoteOrder(q,s.vehicles,id,date);
      if(reservationConflicts(v,s.vehicles).length){if(!reason?.trim())throw new OperationError('Conflito de agenda. Ajuste o box/horário ou registre exceção.');v={...v,orderEvents:appendEvent(v,'agenda','Conflito autorizado',date,reason.trim())};}
      return {...s,vehicles:[v,...s.vehicles],company:{...s.company,quotes:quotes.map(x=>x.id===q.id?{...x,status:'Convertido' as const,convertedOrderId:id,events:[...x.events,{date,status:'Convertido' as const}]}:x)}};
    }),
    saveBox:box=>save(s=>({...s,company:{...s.company,boxes:(s.company.boxes||[]).some(b=>b.id===box.id)?(s.company.boxes||[]).map(b=>b.id===box.id?box:b):[...(s.company.boxes||[]),box]}})),
    deleteVehicle:id=>save(s=>({...s,vehicles:s.vehicles.filter(v=>v.id!==id)})),
    addEmployee:e=>save(s=>({...s,employees:[...s.employees,e]})),
    updateEmployee:(id,updates)=>employeeUpdate(id,e=>({...e,...updates,attendance:updates.dailyRate!==undefined&&updates.dailyRate!==e.dailyRate?e.attendance.map(a=>a.rateSnapshot===undefined?{...a,rateSnapshot:e.dailyRate,legacyRate:true}:a):e.attendance})),
    deleteEmployee:id=>employeeUpdate(id,e=>({...e,active:false})),
    addService:s=>save(d=>({...d,services:[...d.services,s]})),
    updateService:(id,updates)=>serviceUpdate(id,s=>({...s,...updates})),
    deleteService:id=>serviceUpdate(id,s=>({...s,active:false})),
    updateCompany:updates=>save(s=>({...s,company:{...s.company,...updates}})),
    addExpense:expense=>save(s=>({...s,company:{...s.company,expenses:[expense,...(s.company.expenses||[])]}})),
    voidExpense:(id,reason)=>save(s=>({...s,company:{...s.company,expenses:(s.company.expenses||[]).map(e=>e.id===id&&!e.voidedAt?{...e,voidedAt:new Date().toISOString(),voidReason:reason}:e)}})),
    toggleAttendance:(id,date)=>employeeUpdate(id,e=>({...e,attendance:e.attendance.some(a=>a.date===date&&a.paymentStatus==='Pago')||e.active===false?e.attendance:e.attendance.some(a=>a.date===date)?e.attendance.filter(a=>a.date!==date):[...e.attendance,{date,status:'Presente',paymentStatus:'Pendente',rateSnapshot:e.dailyRate} as AttendanceRecord]})),
    updatePaymentStatus:(id,date,status)=>employeeUpdate(id,e=>({...e,attendance:e.attendance.map(a=>a.date===date&&a.paymentStatus!=='Pago'&&status==='Pago'?{...a,paymentStatus:status,rateSnapshot:a.rateSnapshot??e.dailyRate,legacyRate:a.rateSnapshot===undefined||a.legacyRate,paidAt:new Date().toISOString()}:a)})),
    payAllAttendance:id=>employeeUpdate(id,e=>({...e,attendance:e.attendance.map(a=>a.paymentStatus==='Pago'?a:{...a,paymentStatus:'Pago',rateSnapshot:a.rateSnapshot??e.dailyRate,legacyRate:a.rateSnapshot===undefined||a.legacyRate,paidAt:new Date().toISOString()})})),
  }}>{children}</DataContext.Provider>;
}
export function useData(){const context=useContext(DataContext);if(!context)throw Error('useData must be used within a DataProvider');return context}
