
export type VehicleStatus = 'Na Fila' | 'Em Lavagem/Serviço' | 'Pronto para Entrega' | 'Entregue';

export type VehicleCategory = 'Hatch' | 'Sedan' | 'SUV' | 'Caminhonete' | 'Moto';

export type PaymentMethod = 'Espécie' | 'Pix' | 'Crédito' | 'Débito';

export interface ServiceType {
  id: string;
  name: string;
  price: number;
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
  services: string[]; // IDs or names of services
  value: number;
  status: VehicleStatus;
  entryDate: string;
  damages: Damage[];
  paymentMethod?: PaymentMethod;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  attendance: string[]; // ISO Dates
}

export interface CompanySettings {
  name: string;
  phone: string;
  logo?: string;
}
