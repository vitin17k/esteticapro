import type { VehicleEntry, VehicleStatus, InspectionItem, OrderEvent, Quote, WorkSession } from './types';
import { balance,cents,formatPlate,isActive,normalizePlate,paymentsFor,statusLabel,totalFor,validPlate } from './order-utils';

export class OperationError extends Error {}
export function appendEvent(v:VehicleEntry,kind:OrderEvent['kind'],label:string,date:string,note?:string):OrderEvent[]{
 return [...(v.orderEvents||[]),{date,kind,label,...(note?{note}:{}),...(v.responsibleId?{responsibleId:v.responsibleId}:{})}];
}
export function inspectionFor(v:Pick<VehicleEntry,'services'|'serviceItems'>):InspectionItem[]{
 const item=(group:InspectionItem['group'],id:string,label:string,critical=false):InspectionItem=>({id,group,label,critical,state:'Pendente'});
 return [
  item('entrada','pintura','Pintura, riscos e avarias'),item('entrada','rodas','Rodas, vidros e faróis'),item('entrada','interior','Interior, bancos e carpetes'),item('entrada','itens','Chaves, acessórios e objetos'),item('entrada','pedido','Pedido e escopo conferidos'),
  ...v.services.map((label,i)=>item('execução','service-'+i,'Executar: '+label,true)),
  item('entrega','resultado','Serviços contratados e acabamento conferidos',true),
  item('entrega','pendencias','Pendências ou retrabalho resolvidos',true),
  item('entrega','itens-devolvidos','Chaves e acessórios devolvidos ou separados',true),
  item('entrega','cuidados','Orientações e cuidados de manutenção'),
 ];
}
export function qualityPending(v:VehicleEntry){
 return (v.inspection||[]).filter(i=>!i.retiredAt&&i.critical&&i.state!=='OK'&&i.state!=='Não aplicável');
}
export function serviceProgress(v:VehicleEntry){const tasks=(v.inspection||[]).filter(i=>!i.retiredAt&&i.group==='execução');return {done:tasks.filter(i=>i.state==='OK'||i.state==='Não aplicável').length,total:tasks.length}}
export function durationMinutes(v:VehicleEntry,now=Date.now()){
 return Math.floor((v.workSessions||[]).reduce((n,s)=>n+Math.max(0,(s.endedAt?new Date(s.endedAt).getTime():now)-new Date(s.startedAt).getTime()),0)/60000);
}
function closeSessions(s:WorkSession[],date:string){return s.map(x=>x.endedAt?x:{...x,endedAt:date})}
export function operationalChange(previous:VehicleEntry, next:VehicleEntry,date:string,reason?:string):VehicleEntry{
 if(previous.status===next.status)return next;
 const pending=qualityPending(next);
 if((next.status==='Pronto para Entrega'||next.status==='Entregue')&&pending.length&&!reason?.trim())throw new OperationError('Existem '+pending.length+' itens críticos pendentes. Confira a vistoria ou registre uma justificativa.');
 let sessions=next.workSessions||[];
 if(next.status==='Em Lavagem/Serviço'&&!sessions.some(s=>!s.endedAt))sessions=[...sessions,{startedAt:date,...(next.responsibleId?{responsibleId:next.responsibleId}:{})}];
 else if(next.status!=='Em Lavagem/Serviço')sessions=closeSessions(sessions,date);
 const arrived=previous.status==='Agendado'&&next.status!=='Agendado'&&next.status!=='Cancelado';
 const n={...next,lastStatusUpdate:date,workSessions:sessions,...(arrived?{plannedStart:next.plannedStart||previous.plannedStart||previous.entryDate,actualArrival:date,entryDate:date}:{}),...(next.status==='Entregue'?{deliveredAt:date}:{})};
 return {...n,orderEvents:appendEvent(n,'status',statusLabel(previous.status)+' → '+statusLabel(next.status),date,reason?.trim())};
}
export function initialOperational(v:VehicleEntry,date:string):VehicleEntry{
 return {...v,...(v.status==='Agendado'?{plannedStart:v.plannedStart||v.entryDate}:v.status!=='Cancelado'?{actualArrival:v.actualArrival||v.entryDate}:{}),...(v.status==='Em Lavagem/Serviço'?{workSessions:[{startedAt:date,...(v.responsibleId?{responsibleId:v.responsibleId}:{})}]}:{}),...(v.status==='Entregue'?{deliveredAt:date}:{}),orderEvents:appendEvent(v,'status','Ordem criada · '+statusLabel(v.status),date)};
}
export function toggleWork(v:VehicleEntry,date:string):Partial<VehicleEntry>{
 if(v.status!=='Em Lavagem/Serviço')throw new OperationError('Inicie o serviço pelo Kanban antes de controlar o tempo.');
 const running=(v.workSessions||[]).some(s=>!s.endedAt);
 return {workSessions:running?closeSessions(v.workSessions||[],date):[...(v.workSessions||[]),{startedAt:date,...(v.responsibleId?{responsibleId:v.responsibleId}:{})}],orderEvents:appendEvent(v,'tempo',running?'Execução pausada':'Execução retomada',date)};
}
export function orderInterval(v:VehicleEntry){
 const start=new Date(v.plannedStart&&v.status==='Agendado'?v.plannedStart:v.entryDate).getTime();
 const mins=(v.serviceItems||[]).reduce((s,i)=>s+(i.durationMinutes||0),0)||60;
 const end=v.dueDate?new Date(v.dueDate).getTime():start+mins*60000;
 return {start,end:end>start?end:start+mins*60000};
}
export function reservationConflicts(v:VehicleEntry,vehicles:VehicleEntry[]){
 if(!isActive(v)||v.status==='Pronto para Entrega'||(!v.boxId&&!v.responsibleId))return [];
 const a=orderInterval(v);
 return vehicles.filter(o=>o.id!==v.id&&isActive(o)&&o.status!=='Pronto para Entrega'&&((!!v.boxId&&o.boxId===v.boxId)||(!!v.responsibleId&&o.responsibleId===v.responsibleId))).filter(o=>{const b=orderInterval(o);return a.start<b.end&&b.start<a.end});
}
export function quoteState(q:Quote,now=new Date()){return ['Rascunho','Enviado'].includes(q.status)&&new Date(q.validUntil+'T23:59:59')<now?'Vencido':q.status}
export function quoteTransition(q:Quote,next:Quote['status'],date:string,note?:string):Quote{
 const effective=quoteState(q,new Date(date));
 const allowed:Partial<Record<Quote['status'],Quote['status'][]>>={Rascunho:['Enviado','Aprovado','Recusado'],Enviado:['Aprovado','Recusado'],Vencido:['Recusado']};
 if(!allowed[effective]?.includes(next))throw new OperationError('Esta proposta não permite essa alteração. Crie uma nova revisão.');
 if(next==='Aprovado'&&!note?.trim())throw new OperationError('Registre como o cliente aprovou o orçamento.');
 return {...q,status:next,...(next==='Aprovado'?{approval:{date,evidence:note!.trim()}}:{}),events:[...q.events,{date,status:next,...(note?.trim()?{note:note.trim()}: {})}]};
}
export function checkQuote(q:Quote){
 if(!validPlate(q.plate)||!q.clientName.trim()||!q.clientPhone.trim()||!q.items.length||q.items.some(i=>!i.name.trim()||!Number.isFinite(i.price)||i.price<0))throw new OperationError('Preencha placa, cliente, telefone e serviços.');
 if(!Number.isFinite(q.discount)||q.discount<0||cents(q.discount)>q.items.reduce((a,i)=>a+cents(i.price),0)||cents(q.total)!==cents(totalFor(q.items,q.discount)))throw new OperationError('Confira valores e desconto.');
 if(!q.scope.trim()||!q.terms.trim()||!Number.isFinite(new Date(q.validUntil+'T23:59:59').getTime())||!Number.isFinite(new Date(q.plannedStart).getTime())||!Number.isFinite(new Date(q.plannedEnd).getTime())||new Date(q.plannedEnd)<=new Date(q.plannedStart))throw new OperationError('Informe escopo, condições e datas válidas.');
}
export function quoteOrder(q:Quote,vehicles:VehicleEntry[],id:string,date:string):VehicleEntry{
 if(q.status!=='Aprovado'||!q.approval||q.convertedOrderId||vehicles.some(o=>o.quoteId===q.id))throw new OperationError('Somente um orçamento aprovado e não convertido pode gerar OS.');
 if(vehicles.some(o=>isActive(o)&&normalizePlate(o.plate)===normalizePlate(q.plate)))throw new OperationError('Já existe uma OS ativa para esta placa.');
 checkQuote(q);
 const v:VehicleEntry={id,plate:formatPlate(q.plate),clientName:q.clientName,clientPhone:q.clientPhone,make:q.make,model:q.model,category:q.category,color:q.color,services:q.items.map(i=>i.name),serviceItems:q.items,discount:q.discount,value:q.total,status:'Agendado',entryDate:q.plannedStart,plannedStart:q.plannedStart,dueDate:q.plannedEnd,lastStatusUpdate:date,damages:[],payments:[],customerRequest:q.scope,quoteId:q.id,boxId:q.boxId,responsibleId:q.responsibleId};
 return initialOperational({...v,inspection:inspectionFor(v)},date);
}

// Replacing contracted services never silently treats a new task as complete.
// Retain obsolete rows and all event records; leave custom checklist items intact.
export function reconcileInspection(previous:VehicleEntry,next:VehicleEntry,date:string):VehicleEntry{
 if(!next.inspection||JSON.stringify(previous.services)===JSON.stringify(next.services))return next;
 const obsolete=next.inspection.filter(i=>!i.retiredAt&&i.group==='execução'&&i.id.startsWith('service-'));
 const newItems=inspectionFor(next).filter(i=>i.group==='execução').map((i,index)=>({...i,id:'service-'+date+'-'+index}));
 const inspection=[...next.inspection.map(i=>obsolete.includes(i)?{...i,retiredAt:date}:i),...newItems];
 return {...next,inspection,orderEvents:appendEvent(next,'comercial','Checklist atualizado após mudança dos serviços',date)};
}
