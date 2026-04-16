
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { VehicleEntry, Employee, ServiceType, CompanySettings, AttendanceRecord } from '@/lib/types';
import { MOCK_VEHICLES, MOCK_EMPLOYEES, MOCK_COMPANY } from '@/lib/mock-data';

interface DataContextType {
  vehicles: VehicleEntry[];
  employees: Employee[];
  services: ServiceType[];
  company: CompanySettings;
  addVehicle: (v: VehicleEntry) => void;
  updateVehicle: (id: string, updates: Partial<VehicleEntry>) => void;
  deleteVehicle: (id: string) => void;
  addEmployee: (e: Employee) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  addService: (s: ServiceType) => void;
  updateService: (id: string, updates: Partial<ServiceType>) => void;
  deleteService: (id: string) => void;
  updateCompany: (updates: Partial<CompanySettings>) => void;
  toggleAttendance: (employeeId: string, date: string) => void;
  updatePaymentStatus: (employeeId: string, date: string, status: 'Pendente' | 'Pago') => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const INITIAL_SERVICES: ServiceType[] = [
  { id: 's1', name: 'Lavagem Simples', price: 50 },
  { id: 's2', name: 'Lavagem Detalhada', price: 150 },
  { id: 's3', name: 'Polimento', price: 450 },
  { id: 's4', name: 'Higienização Interna', price: 250 },
  { id: 's5', name: 'Vitrificação', price: 1200 },
  { id: 's6', name: 'Limpeza de Motor', price: 100 },
];

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [vehicles, setVehicles] = useState<VehicleEntry[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [services, setServices] = useState<ServiceType[]>([]);
  const [company, setCompany] = useState<CompanySettings>(MOCK_COMPANY);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedVehicles = localStorage.getItem('esteticapro_vehicles');
    const storedEmployees = localStorage.getItem('esteticapro_employees');
    const storedServices = localStorage.getItem('esteticapro_services');
    const storedCompany = localStorage.getItem('esteticapro_company');

    setVehicles(storedVehicles ? JSON.parse(storedVehicles) : MOCK_VEHICLES);
    setEmployees(storedEmployees ? JSON.parse(storedEmployees) : MOCK_EMPLOYEES);
    setServices(storedServices ? JSON.parse(storedServices) : INITIAL_SERVICES);
    if (storedCompany) setCompany(JSON.parse(storedCompany));
    
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('esteticapro_vehicles', JSON.stringify(vehicles));
      localStorage.setItem('esteticapro_employees', JSON.stringify(employees));
      localStorage.setItem('esteticapro_services', JSON.stringify(services));
      localStorage.setItem('esteticapro_company', JSON.stringify(company));
    }
  }, [vehicles, employees, services, company, isLoaded]);

  const addVehicle = (v: VehicleEntry) => setVehicles(prev => [v, ...prev]);
  const updateVehicle = (id: string, updates: Partial<VehicleEntry>) => 
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
  const deleteVehicle = (id: string) => setVehicles(prev => prev.filter(v => v.id !== id));

  const addEmployee = (e: Employee) => setEmployees(prev => [...prev, e]);
  const updateEmployee = (id: string, updates: Partial<Employee>) => 
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  const deleteEmployee = (id: string) => setEmployees(prev => prev.filter(e => e.id !== id));

  const toggleAttendance = (employeeId: string, date: string) => {
    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        const existing = e.attendance.find(a => a.date === date);
        if (existing) {
          return { ...e, attendance: e.attendance.filter(a => a.date !== date) };
        } else {
          const newRecord: AttendanceRecord = { date, status: 'Presente', paymentStatus: 'Pendente' };
          return { ...e, attendance: [...e.attendance, newRecord] };
        }
      }
      return e;
    }));
  };

  const updatePaymentStatus = (employeeId: string, date: string, status: 'Pendente' | 'Pago') => {
    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        return {
          ...e,
          attendance: e.attendance.map(a => a.date === date ? { ...a, paymentStatus: status } : a)
        };
      }
      return e;
    }));
  };

  const addService = (s: ServiceType) => setServices(prev => [...prev, s]);
  const updateService = (id: string, updates: Partial<ServiceType>) => 
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  const deleteService = (id: string) => setServices(prev => prev.filter(s => s.id !== id));

  const updateCompany = (updates: Partial<CompanySettings>) => setCompany(prev => ({ ...prev, ...updates }));

  return (
    <DataContext.Provider value={{
      vehicles, employees, services, company,
      addVehicle, updateVehicle, deleteVehicle,
      addEmployee, updateEmployee, deleteEmployee,
      addService, updateService, deleteService,
      updateCompany, toggleAttendance, updatePaymentStatus
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) throw new Error('useData must be used within a DataProvider');
  return context;
}
