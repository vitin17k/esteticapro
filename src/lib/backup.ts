import type { CompanySettings, Employee, ServiceType, VehicleEntry } from './types';
export type Backup = { format:'esteticapro-backup-v1'; vehicles:VehicleEntry[]; employees:Employee[]; services:ServiceType[]; company:CompanySettings };
const obj=(v:unknown): v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown):v is string=>typeof v==='string';
const num=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const date=(v:unknown)=>str(v)&&Number.isFinite(new Date(v).getTime());
const optional=(v:unknown,fn:(v:unknown)=>boolean)=>v===undefined||fn(v);
const list=(v:unknown,fn:(v:unknown)=>boolean)=>Array.isArray(v)&&v.every(fn);
const photos=(v:unknown)=>list(v,p=>str(p)&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(p));
const service=(v:unknown)=>obj(v)&&str(v.id)&&str(v.name)&&num(v.price)&&optional(v.durationMinutes,num)&&optional(v.active,x=>typeof x==='boolean');
const method=(v:unknown)=>str(v)&&['Pix','Espécie','Crédito','Débito','Outro'].includes(v);
const oneOf=(v:unknown,values:string[])=>str(v)&&values.includes(v);
const quoteStatus=(v:unknown)=>oneOf(v,['Rascunho','Enviado','Aprovado','Recusado','Vencido','Convertido','Substituído']);
const quote=(v:unknown)=>obj(v)&&['id','number','plate','clientName','clientPhone','make','model','category','scope','terms'].every(k=>str(v[k]))&&num(v.version)&&v.version>=1&&quoteStatus(v.status)&&list(v.items,service)&&num(v.discount)&&num(v.total)&&date(v.createdAt)&&date(v.validUntil)&&date(v.plannedStart)&&date(v.plannedEnd)&&['color','previousId','responsibleId','boxId','convertedOrderId'].every(k=>optional(v[k],str))&&optional(v.approval,a=>obj(a)&&date(a.date)&&str(a.evidence))&&list(v.events,e=>obj(e)&&date(e.date)&&quoteStatus(e.status)&&optional(e.note,str));
const inspection=(v:unknown)=>obj(v)&&str(v.id)&&str(v.label)&&oneOf(v.group,['entrada','execução','entrega'])&&oneOf(v.state,['Pendente','OK','Avaria','Não aplicável','Não verificado'])&&typeof v.critical==='boolean'&&optional(v.note,str)&&optional(v.checkedAt,date)&&optional(v.retiredAt,date);
const orderEvent=(v:unknown)=>obj(v)&&date(v.date)&&oneOf(v.kind,['status','tempo','vistoria','agenda','comercial'])&&str(v.label)&&optional(v.note,str)&&optional(v.responsibleId,str);
const vehicle=(v:unknown)=>obj(v)&&['id','plate','clientName','clientPhone','make','model','category'].every(k=>str(v[k]))&&num(v.value)&&date(v.entryDate)&&date(v.lastStatusUpdate)&&str(v.status)&&['Na Fila','Em Lavagem/Serviço','Pronto para Entrega','Entregue','Agendado','Cancelado'].includes(v.status)&&list(v.services,str)&&list(v.damages,d=>obj(d)&&str(d.part)&&str(d.type))&&optional(v.paymentMethod,method)&&optional(v.serviceItems,x=>list(x,service))&&optional(v.payments,x=>list(x,p=>obj(p)&&str(p.id)&&num(p.amount)&&method(p.method)&&date(p.date)&&optional(p.voidedAt,date)&&optional(p.voidReason,str)))&&optional(v.discount,num)&&optional(v.manualTotal,x=>typeof x==='boolean')&&optional(v.dueDate,date)&&optional(v.beforePhotos,photos)&&optional(v.afterPhotos,photos)&&['color','vehicleNotes','customerRequest','arrivalCondition','observations','responsibleId','boxId','quoteId'].every(k=>optional(v[k],str))&&['plannedStart','actualArrival','deliveredAt','appointmentConfirmedAt','noShowAt'].every(k=>optional(v[k],date))&&optional(v.inspection,x=>list(x,inspection))&&optional(v.orderEvents,x=>list(x,orderEvent))&&optional(v.workSessions,x=>list(x,s=>obj(s)&&date(s.startedAt)&&optional(s.endedAt,date)&&optional(s.responsibleId,str)));
const employee=(v:unknown)=>obj(v)&&str(v.id)&&str(v.name)&&str(v.role)&&num(v.dailyRate)&&optional(v.active,x=>typeof x==='boolean')&&list(v.attendance,a=>obj(a)&&str(a.date)&&a.status==='Presente'&&(a.paymentStatus==='Pago'||a.paymentStatus==='Pendente')&&optional(a.rateSnapshot,num)&&optional(a.legacyRate,x=>typeof x==='boolean')&&optional(a.paidAt,date));
export function parseBackup(text:string):Backup{
  const v:unknown=JSON.parse(text);
  if(!obj(v)||v.format!=='esteticapro-backup-v1'||!list(v.vehicles,vehicle)||!list(v.services,service)||!list(v.employees,employee)||!obj(v.company)||!str(v.company.name)||!str(v.company.phone)||!optional(v.company.yardAlerts,x=>typeof x==='boolean')||!optional(v.company.yardCapacity,x=>num(x)&&Number(x)>0)||!optional(v.company.quotes,x=>list(x,quote))||!optional(v.company.boxes,x=>list(x,b=>obj(b)&&str(b.id)&&str(b.name)&&typeof b.active==='boolean'))||!optional(v.company.expenses,x=>list(x,e=>obj(e)&&str(e.id)&&str(e.description)&&str(e.category)&&num(e.amount)&&str(e.date)&&method(e.method)&&optional(e.voidedAt,date)&&optional(e.voidReason,str)))) throw Error('Arquivo inválido ou incompatível.');
  return v as unknown as Backup;
}
export function restoreBackup(backup:Backup,storage:Storage){
  const pairs=[['esteticapro_vehicles',backup.vehicles],['esteticapro_employees',backup.employees],['esteticapro_services',backup.services],['esteticapro_company',backup.company]] as const;
  const previous=pairs.map(([k])=>[k,storage.getItem(k)] as const);
  const changed:string[]=[];
  try{for(const [k,v] of pairs){storage.setItem(k,JSON.stringify(v));changed.push(k)}}catch(error){
    for(const [k,v] of previous){if(changed.includes(k)){if(v===null)storage.removeItem(k);else storage.setItem(k,v)}}
    throw error;
  }
}
