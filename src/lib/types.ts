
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
}
