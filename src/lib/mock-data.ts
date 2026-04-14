
import { VehicleEntry, Employee, CompanySettings } from './types';

export const MOCK_COMPANY: CompanySettings = {
  name: 'Brilho Elite Detailing',
  phone: '(11) 98765-4321',
};

export const MOCK_VEHICLES: VehicleEntry[] = [
  {
    id: '1',
    plate: 'ABC-1234',
    clientName: 'Ricardo Oliveira',
    clientPhone: '(11) 99122-3344',
    make: 'Volkswagen',
    model: 'Golf GTI',
    category: 'Hatch',
    services: ['Lavagem Detalhada', 'Vitrificação'],
    value: 850,
    status: 'Em Lavagem/Serviço',
    entryDate: new Date().toISOString(),
    damages: [{ part: 'Para-choque dianteiro', type: 'Risco leve' }],
  },
  {
    id: '2',
    plate: 'XYZ-5678',
    clientName: 'Mariana Santos',
    clientPhone: '(11) 98877-6655',
    make: 'Toyota',
    model: 'Corolla Altis',
    category: 'Sedan',
    services: ['Polimento', 'Higienização Interna'],
    value: 1200,
    status: 'Na Fila',
    entryDate: new Date().toISOString(),
    damages: [],
  },
  {
    id: '3',
    plate: 'LMN-9012',
    clientName: 'João Pereira',
    clientPhone: '(11) 97766-5544',
    make: 'Jeep',
    model: 'Compass',
    category: 'SUV',
    services: ['Lavagem Simples'],
    value: 120,
    status: 'Pronto para Entrega',
    entryDate: new Date().toISOString(),
    damages: [{ part: 'Roda traseira esquerda', type: 'Ralado' }],
  },
  {
    id: '4',
    plate: 'RTS-4433',
    clientName: 'Ana Clara',
    clientPhone: '(11) 95544-3322',
    make: 'Honda',
    model: 'Civic Type R',
    category: 'Sedan',
    services: ['Vitrificação'],
    value: 2500,
    status: 'Entregue',
    entryDate: new Date().toISOString(),
    damages: [],
  }
];

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'e1',
    name: 'Carlos Alberto',
    role: 'Limpador Sênior',
    attendance: ['2023-10-01', '2023-10-02', '2023-10-04'],
  },
  {
    id: 'e2',
    name: 'Fabio Junior',
    role: 'Polidor Especialista',
    attendance: ['2023-10-01', '2023-10-03', '2023-10-04'],
  }
];
