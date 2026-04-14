
"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Users, 
  UserPlus, 
  CalendarCheck, 
  Calendar as CalendarIcon,
  Search,
  Trash2,
  Edit,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Employee } from '@/lib/types';

export default function EmployeesPage() {
  const { toast } = useToast();
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCheckIn = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    const employee = employees.find(e => e.id === id);
    if (employee && !employee.attendance.includes(today)) {
      updateEmployee(id, { attendance: [...employee.attendance, today] });
      toast({
        title: "Presença Confirmada",
        description: `Check-in realizado para ${employee.name}.`,
      });
    }
  };

  const onSaveEmployee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const role = formData.get('role') as string;

    if (editingEmployee) {
      updateEmployee(editingEmployee.id, { name, role });
      toast({ title: "Funcionário Atualizado" });
      setEditingEmployee(null);
    } else {
      addEmployee({
        id: Math.random().toString(36).substr(2, 9),
        name,
        role,
        attendance: []
      });
      toast({ title: "Funcionário Cadastrado" });
      setIsAddDialogOpen(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold">Funcionários</h1>
            <p className="text-muted-foreground">Gerencie sua equipe e controle as presenças.</p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white font-bold rounded-xl h-12">
                <UserPlus className="mr-2 h-5 w-5" />
                Cadastrar Funcionário
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Funcionário</DialogTitle>
              </DialogHeader>
              <form onSubmit={onSaveEmployee} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input id="name" name="name" required placeholder="Ex: João Silva" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Cargo / Função</Label>
                  <Input id="role" name="role" required placeholder="Ex: Polidor Especialista" />
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full">Salvar Funcionário</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2 text-center">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Equipe</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-4xl font-headline font-bold">{employees.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="pb-2 text-center">
              <CardTitle className="text-sm font-medium text-muted-foreground">Presenças Hoje</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-4xl font-headline font-bold text-accent">
                {employees.filter(e => e.attendance.includes(new Date().toISOString().split('T')[0])).length}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="pb-2 text-center">
              <CardTitle className="text-sm font-medium text-muted-foreground">Status Geral</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-4xl font-headline font-bold text-emerald-400">Ativo</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por nome ou cargo..." 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEmployees.map(employee => (
              <Card key={employee.id} className="bg-card border-border hover:shadow-lg transition-all relative group">
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={() => setEditingEmployee(employee)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => {
                    if (confirm(`Excluir ${employee.name}?`)) deleteEmployee(employee.id);
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <CardContent className="p-6 space-y-6">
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

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/50">
                    <div className="text-center border-r border-border/50">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Este Mês</p>
                      <p className="text-xl font-headline font-bold">{employee.attendance.length} <span className="text-xs font-normal">dias</span></p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Hoje</p>
                      {employee.attendance.includes(new Date().toISOString().split('T')[0]) ? (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Presente</Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">Ausente</Badge>
                      )}
                    </div>
                  </div>

                  <Button 
                    onClick={() => handleCheckIn(employee.id)}
                    className="w-full bg-secondary text-foreground hover:bg-primary hover:text-white transition-all font-bold"
                  >
                    <CalendarCheck className="mr-2 h-5 w-5" />
                    Marcar Presença Hoje
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingEmployee} onOpenChange={() => setEditingEmployee(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Funcionário</DialogTitle>
          </DialogHeader>
          {editingEmployee && (
            <form onSubmit={onSaveEmployee} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nome Completo</Label>
                <Input id="edit-name" name="name" defaultValue={editingEmployee.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Cargo / Função</Label>
                <Input id="edit-role" name="role" defaultValue={editingEmployee.role} required />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full">Salvar Alterações</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
