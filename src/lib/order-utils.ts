import type { VehicleEntry, PaymentRecord, ServiceSnapshot, VehicleStatus } from './types';

export function phoneKey(phone:string){const n=phone.replace(/\D/g,'');return (n.length===12||n.length===13)&&n.startsWith('55')?n.slice(2):n;}
export const normalizePlate = (plate: string) => plate.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const validPlate = (plate: string) => /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizePlate(plate));
export const formatPlate = (plate: string) => {
  const p = normalizePlate(plate);
  return /^[A-Z]{3}[0-9]{4}$/.test(p) ? p.slice(0, 3) + '-' + p.slice(3) : p;
};
export const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
export const cents = (value: number) => Math.round(value * 100);
export const sumServices = (items: ServiceSnapshot[]) => items.reduce((sum, item) => sum + cents(item.price), 0) / 100;
export const totalFor = (items: ServiceSnapshot[], discount: number) => Math.max(0, cents(sumServices(items)) - cents(discount)) / 100;
export function paymentsFor(v: VehicleEntry): PaymentRecord[] {
  if (v.payments) return v.payments.filter(p=>!p.voidedAt);
  // In the previous version, the delivery action recorded the full payment method.
  if (v.status === 'Entregue' && v.paymentMethod && v.value > 0) return [{
    id: 'legacy-' + v.id, amount: v.value, method: v.paymentMethod,
    date: v.lastStatusUpdate || v.entryDate,
  }];
  return [];
}
export const received = (v: VehicleEntry) => paymentsFor(v).reduce((sum, p) => sum + cents(p.amount), 0) / 100;
export const balance = (v: VehicleEntry) => Math.max(0, cents(v.value) - cents(received(v))) / 100;
export const paymentState = (v: VehicleEntry) => balance(v) === 0 ? 'Quitado' : received(v) > 0 ? 'Parcial' : 'Em aberto';
export const isActive = (v: VehicleEntry) => !['Entregue', 'Cancelado'].includes(v.status);
export const isLate = (v: VehicleEntry, now = Date.now()) => isActive(v) && v.status !== 'Pronto para Entrega' && !!v.dueDate && new Date(v.dueDate).getTime() < now;
export const statusLabel = (status: VehicleStatus) => ({ 'Na Fila':'Recebido', 'Em Lavagem/Serviço':'Em execução', 'Pronto para Entrega':'Pronto para retirada', Entregue:'Entregue', Agendado:'Agendado', Cancelado:'Cancelado' })[status];
export const localDate = (date = new Date()) => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
export const dateTimeInput = (date = new Date()) => localDate(date) + 'T' + String(date.getHours()).padStart(2,'0') + ':' + String(date.getMinutes()).padStart(2,'0');
export const dateBR = (date?: string) => date && Number.isFinite(new Date(date).getTime()) ? new Date(date).toLocaleString('pt-BR', {dateStyle:'short',timeStyle:'short'}) : 'Não informada';
const clean = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function matchesOrder(v: VehicleEntry, q: string) {
  if (!q.trim()) return true;
  const digits = q.replace(/\D/g, '');
  return clean([v.plate, v.clientName, v.clientPhone, v.make, v.model, ...v.services].join(' ')).includes(clean(q))
    || normalizePlate(v.plate).includes(normalizePlate(q)) && normalizePlate(q).length >= 3
    || digits.length >= 3 && !/[a-z]/i.test(q) && phoneKey(v.clientPhone).includes(phoneKey(digits));
}
export const historyFor = (vehicles: VehicleEntry[], plate: string) => vehicles.filter(v => normalizePlate(v.plate) === normalizePlate(plate)).sort((a,b) => b.entryDate.localeCompare(a.entryDate));
export const summaryFor = (v: VehicleEntry) => ['EsteticaPro | Ordem de serviço', 'Veículo: ' + v.plate + ' · ' + v.make + ' ' + v.model, 'Serviços: ' + (v.serviceItems?.map(s => s.name + ' (' + money(s.price) + ')').join(', ') || v.services.join(', ')), 'Desconto: ' + money(v.discount || 0), (v.manualTotal ? 'Total acordado (ajuste manual): ' : 'Total: ') + money(v.value), 'Previsão de entrega: ' + dateBR(v.dueDate)].join('\n');
