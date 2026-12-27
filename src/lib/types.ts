
export type VehicleStatus = 'Na Fila' | 'Em Lavagem/Serviço' | 'Pronto para Entrega' | 'Entregue' | 'Agendado' | 'Cancelado';

export type VehicleCategory = 'Hatch' | 'Sedan' | 'SUV' | 'Caminhonete' | 'Moto';

export type PaymentMethod = 'Espécie' | 'Pix' | 'Crédito' | 'Débito' | 'Outro';

export interface ServiceType {
  id: string;
  name: string;
  price: number;
  durationMinutes?: number;
  active?: boolean;
}

export interface ServiceSnapshot {
  id: string;
  name: string;
  price: number;
  durationMinutes?: number;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  voidedAt?: string;
  voidReason?: string;
}

export interface Damage {
  part: string;
  type: string;
}

export interface VehicleEntry {
  id: string;
  plate: string;
  clientName: string;
  clientPhone: string;
  make: string;
  model: string;
  category: VehicleCategory;
  services: string[]; 
  value: number;
  status: VehicleStatus;
  entryDate: string;
  lastStatusUpdate: string;
  damages: Damage[];
  paymentMethod?: PaymentMethod;
  observations?: string;
  responsibleId?: string;
  dueDate?: string;
  color?: string;
  vehicleNotes?: string;
  customerRequest?: string;
  arrivalCondition?: string;
  serviceItems?: ServiceSnapshot[];
  discount?: number;
  manualTotal?: boolean;
  payments?: PaymentRecord[];
  beforePhotos?: string[];
  afterPhotos?: string[];
  quoteId?:string;
  boxId?:string;
  plannedStart?:string;
  actualArrival?:string;
  appointmentConfirmedAt?:string;
  noShowAt?:string;
  deliveredAt?:string;
  inspection?:InspectionItem[];
  workSessions?:WorkSession[];
  orderEvents?:OrderEvent[];
}

export interface AttendanceRecord {
  date: string;
  status: 'Presente';
  paymentStatus: 'Pendente' | 'Pago';
  rateSnapshot?: number;
  legacyRate?: boolean;
  paidAt?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  dailyRate: number;
  attendance: AttendanceRecord[]; 
  servicesCompleted?: number;
  active?: boolean;
}

export interface ExpenseRecord { id:string; description:string; category:string; amount:number; date:string; method:PaymentMethod; voidedAt?:string; voidReason?:string }

export interface CompanySettings {
  name: string;
  phone: string;
  logo?: string;
  primaryColor?: string;
  yardAlerts?: boolean;
  yardCapacity?: number;
  expenses?: ExpenseRecord[];
  quotes?:Quote[];
  boxes?:WorkBox[];
}

export type QuoteStatus = 'Rascunho'|'Enviado'|'Aprovado'|'Recusado'|'Vencido'|'Convertido'|'Substituído';
export interface QuoteEvent { date:string; status:QuoteStatus; note?:string }
export interface Quote {
 id:string; number:string; version:number; previousId?:string; status:QuoteStatus;
 plate:string; clientName:string; clientPhone:string; make:string; model:string; color?:string; category:VehicleCategory;
 items:ServiceSnapshot[]; discount:number; total:number; scope:string; terms:string;
 createdAt:string; validUntil:string; plannedStart:string; plannedEnd:string; responsibleId?:string; boxId?:string;
 approval?:{date:string; evidence:string}; convertedOrderId?:string; events:QuoteEvent[];
}
export interface WorkBox { id:string; name:string; active:boolean }
export interface InspectionItem { id:string; label:string; group:'entrada'|'execução'|'entrega'; state:'Pendente'|'OK'|'Avaria'|'Não aplicável'|'Não verificado'; critical:boolean; note?:string; checkedAt?:string; retiredAt?:string }
export interface WorkSession { startedAt:string; endedAt?:string; responsibleId?:string }
export interface OrderEvent { date:string; kind:'status'|'tempo'|'vistoria'|'agenda'|'comercial'; label:string; note?:string; responsibleId?:string }
