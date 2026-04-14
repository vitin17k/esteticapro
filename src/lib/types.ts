
export type VehicleStatus = 'Na Fila' | 'Em Lavagem/Serviço' | 'Pronto para Entrega' | 'Entregue';

export type VehicleCategory = 'Hatch' | 'Sedan' | 'SUV' | 'Caminhonete' | 'Moto';

export type ServiceType = 'Lavagem Simples' | 'Lavagem Detalhada' | 'Polimento' | 'Higienização Interna' | 'Vitrificação' | 'Limpeza de Motor';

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
  services: ServiceType[];
  value: number;
  status: VehicleStatus;
  entryDate: string;
  damages: Damage[];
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
