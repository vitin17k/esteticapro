
"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Users, 
  UserPlus, 
  CalendarCheck, 
  Calendar as CalendarIcon,
  Search,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MOCK_EMPLOYEES } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export default function EmployeesPage() {
  const { toast } = useToast();
  const [employees, setEmployees] = useState(MOCK_EMPLOYEES);

  const handleCheckIn = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    setEmployees(prev => prev.map(e => {
      if (e.id === id) {
        if (e.attendance.includes(today)) return e;
        return { ...e, attendance: [...e.attendance, today] };
      }
      return e;
    }));
    toast({
      title: "Presença Confirmada",
      description: "Check-in realizado com sucesso para hoje.",
    });
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold">Funcionários</h1>
            <p className="text-muted-foreground">Gerencie sua equipe e controle as presenças.</p>
          </div>
          <Button className="bg-primary text-white font-bold rounded-xl h-12">
            <UserPlus className="mr-2 h-5 w-5" />
            Cadastrar Funcionário
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Diaristas hoje</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-headline font-bold">2/2</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Equipe</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-headline font-bold">{employees.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Média Presença</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-headline font-bold">94%</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome..." className="pl-10" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {employees.map(employee => (
              <Card key={employee.id} className="bg-card border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 border-2 border-primary/20">
                        <AvatarImage src={`https://picsum.photos/seed/${employee.id}/100/100`} />
                        <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-bold text-lg leading-none">{employee.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{employee.role}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/50">
                    <div className="text-center border-r border-border/50">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Este Mês</p>
                      <p className="text-xl font-headline font-bold">{employee.attendance.length} <span className="text-xs font-normal">dias</span></p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Status</p>
                      <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">Ativo</Badge>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button 
                      onClick={() => handleCheckIn(employee.id)}
                      className="w-full bg-secondary text-foreground hover:bg-primary hover:text-white transition-all font-bold"
                    >
                      <CalendarCheck className="mr-2 h-5 w-5" />
                      Marcar Presença Hoje
                    </Button>
                    <Button variant="ghost" className="w-full text-muted-foreground text-xs">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      Histórico Completo
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
