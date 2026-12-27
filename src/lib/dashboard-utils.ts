import type { VehicleEntry, Employee, CompanySettings } from './types';
import { balance, cents, localDate, normalizePlate, paymentsFor, isActive, isLate } from './order-utils';

export type Period = 'today' | 'week' | 'month' | 'all';
export const periodLabel: Record<Period,string> = {today:'Hoje',week:'7 dias',month:'Este mês',all:'Tudo'};
export function periodBounds(period:Period, now:Date) {
  const end=localDate(now);
  const start=new Date(now);
  if(period==='month')start.setDate(1);
  if(period==='week')start.setDate(start.getDate()-6);
  return {from:period==='all'?'':localDate(start),to:period==='all'?'':end};
}
export function inBounds(date:string, from:string, to:string){
  const day=date.length===10?date:localDate(new Date(date));
  return (!from||day>=from)&&(!to||day<=to);
}
export function dashboardMetrics(vehicles:VehicleEntry[],employees:Employee[],company:CompanySettings,period:Period,now:Date){
  const {from,to}=periodBounds(period,now);
  const within=(d:string)=>inBounds(d,from,to);
  const orders=vehicles.filter(v=>v.status!=='Cancelado'&&within(v.entryDate));
  const allPayments=vehicles.flatMap(paymentsFor);
  const incoming=allPayments.filter(p=>within(p.date)).reduce((s,p)=>s+cents(p.amount),0);
  const expenses=(company.expenses||[]).filter(e=>!e.voidedAt&&within(e.date)).reduce((s,e)=>s+cents(e.amount),0);
  const staff=employees.flatMap(e=>e.attendance).filter(a=>a.paymentStatus==='Pago'&&a.paidAt&&a.rateSnapshot!==undefined&&within(a.paidAt)).reduce((s,a)=>s+cents(a.rateSnapshot!),0);
  const total=orders.reduce((s,v)=>s+cents(v.value),0);
  const outstanding=orders.reduce((s,v)=>s+cents(balance(v)),0);
  const outstandingAll=vehicles.filter(v=>v.status!=='Cancelado').reduce((s,v)=>s+cents(balance(v)),0);
  const unique=new Set(orders.map(v=>normalizePlate(v.plate)).filter(Boolean)).size;
  const active=vehicles.filter(isActive);
  const yard=active.filter(v=>v.status!=='Agendado');
  const late=active.filter(v=>isLate(v,now.getTime()));
  const delivered=vehicles.filter(v=>v.status==='Entregue'&&within(v.deliveredAt||v.lastStatusUpdate||v.entryDate));
  const today=localDate(now);
  const dueToday=active.filter(v=>!!v.dueDate&&inBounds(v.dueDate,today,today));
  const services=new Map<string,number>();
  for(const v of orders) for(const name of new Set(v.services)) services.set(name,(services.get(name)||0)+1);
  return {from,to,orders,unique,total:total/100,incoming:incoming/100,expenses:(expenses+staff)/100,cash:(incoming-expenses-staff)/100,outstanding:outstanding/100,outstandingAll:outstandingAll/100,ticket:orders.length?Math.round(total/orders.length)/100:0,active,yard,late,delivered,dueToday,services:[...services].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR')),allPayments};
}
