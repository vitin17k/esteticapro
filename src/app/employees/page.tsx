
"use client"

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Users, 
  UserPlus, 
  CalendarCheck, 
  Search,
  Trash2,
  Edit,
  Wallet,
  CalendarDays,
  CheckCircle2,
  Clock,
  History,
  CheckCircle,
  AlertCircle,
  CreditCard,
  ChevronLeft,
  ChevronRight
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
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Employee, AttendanceRecord } from '@/lib/types';
import { localDate, money } from '@/lib/order-utils';
import { cn } from '@/lib/utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function EmployeesPage() {
  const { toast } = useToast();
  const { employees, addEmployee, updateEmployee, deleteEmployee, toggleAttendance, updatePaymentStatus, payAllAttendance, isSaving } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [historySnapshot, setHistoryEmployee] = useState<Employee | null>(null);
  const historyEmployee=employees.find(e=>e.id===historySnapshot?.id)||null;

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleCheckIn = async (id: string) => {
    const today = localDate();
    if(!await toggleAttendance(id, today))return;
    toast({
      title: "Status Atualizado",
      description: `Registro de presença alterado com sucesso.`,
    });
  };

  const onSaveEmployee = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const role = formData.get('role') as string;
    const dailyRate = parseFloat(formData.get('dailyRate') as string) || 0;

    if (editingEmployee) {
      if(!await updateEmployee(editingEmployee.id, { name, role, dailyRate }))return;
      toast({ title: "Funcionário Atualizado" });
      setEditingEmployee(null);
    } else {
      if(!await addEmployee({
        id: Math.random().toString(36).substr(2, 9),
        name,
        role,
        dailyRate,
        attendance: []
      }))return;
      toast({ title: "Funcionário Cadastrado" });
      setIsAddDialogOpen(false);
    }
  };

  const calculatePendingAmount = (employee: Employee) => {
    return employee.attendance.filter(a=>a.paymentStatus==='Pendente').reduce((s,a)=>s+(a.rateSnapshot??employee.dailyRate),0);
  };

  const getPresenceThisMonth = (employee: Employee) => {
    const currentMonth = format(new Date(), 'yyyy-MM');
    return employee.attendance.filter(a => a.date.startsWith(currentMonth)).length;
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-4xl font-bold tracking-tight">Gestão de <span className="text-primary">Equipe</span></h1>
            <p className="text-muted-foreground">Controle de diárias, presenças e pagamentos em tempo real.</p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white font-bold rounded-2xl h-12 shadow-lg shadow-primary/20">
                <UserPlus className="mr-2 h-5 w-5" />
                Cadastrar Colaborador
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10">
              <DialogHeader>
                <DialogTitle className="text-2xl font-headline">Novo Colaborador</DialogTitle>
                <DialogDescription>Preencha os dados básicos e a diária combinada.</DialogDescription>
              </DialogHeader>
              <form onSubmit={onSaveEmployee} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome Completo</Label>
                  <Input id="name" name="name" required placeholder="Ex: João Silva" className="bg-secondary/30 h-12 rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="role" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cargo</Label>
                    <Input id="role" name="role" required placeholder="Ex: Polidor" className="bg-secondary/30 h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dailyRate" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Valor Diária (R$)</Label>
                    <Input id="dailyRate" name="dailyRate" type="number" min="0" step="0.01" required placeholder="80" className="bg-secondary/30 h-12 rounded-xl" />
                  </div>
                </div>
                <DialogFooter className="pt-4">
                  <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg">Salvar Colaborador</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-card">
            <CardContent className="p-6">
              <Users className="h-6 w-6 text-primary mb-2" />
              <p className="text-sm font-medium text-muted-foreground">Total Equipe</p>
              <p className="text-3xl font-headline font-bold">{employees.length}</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardContent className="p-6">
              <CalendarCheck className="h-6 w-6 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-muted-foreground">Presenças Hoje</p>
              <p className="text-3xl font-headline font-bold">
                {employees.filter(e => e.attendance.some(a => a.date === localDate())).length}
              </p>
            </CardContent>
          </Card>
          <Card className="glass-card border-orange-500/20">
            <CardContent className="p-6">
              <Wallet className="h-6 w-6 text-orange-400 mb-2" />
              <p className="text-sm font-medium text-muted-foreground">Total Pendente</p>
              <p className="text-3xl font-headline font-bold text-orange-400">
                {money(employees.reduce((acc, curr) => acc + calculatePendingAmount(curr), 0))}
              </p>
            </CardContent>
          </Card>
          <Card className="glass-card border-accent/20">
            <CardContent className="p-6">
              <Clock className="h-6 w-6 text-accent mb-2" />
              <p className="text-sm font-medium text-muted-foreground">Ativos no Mês</p>
              <p className="text-3xl font-headline font-bold text-accent">
                {employees.filter(e => getPresenceThisMonth(e) > 0).length}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="relative max-w-sm">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por nome ou cargo..." 
              className="pl-12 h-12 bg-secondary/30 rounded-2xl border-white/5" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEmployees.map(employee => {
              const pending = calculatePendingAmount(employee);
              const isPresentToday = employee.attendance.some(a => a.date === localDate());
              
              return (
                <Card key={employee.id} className="glass-card hover:translate-y-[-4px] transition-all duration-300 relative group">
                  <div className="absolute top-4 right-4 flex gap-1 opacity-100 transition-opacity">
                    <Button aria-label="Editar colaborador" size="icon" variant="ghost" className="h-10 w-10 text-muted-foreground" onClick={() => setEditingEmployee(employee)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button aria-label={employee.active===false?"Reativar colaborador":"Inativar colaborador"} size="icon" variant="ghost" className="h-10 w-10 text-destructive" onClick={() => {
                      if (employee.active===false) updateEmployee(employee.id,{active:true}); else if (confirm(`Inativar ${employee.name}? O histórico será preservado.`)) deleteEmployee(employee.id);
                    }}>
                      {employee.active===false?<CheckCircle2 className="h-4 w-4"/>:<Trash2 className="h-4 w-4"/>}
                    </Button>
                  </div>
                  
                  <CardContent className="p-6 space-y-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-16 w-16 border-2 border-primary/20 p-1 bg-background">

                        <AvatarFallback className="bg-secondary text-primary font-bold">{employee.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-black text-xl leading-none">{employee.name}{employee.active===false&&<span className="text-xs text-muted-foreground ml-2">(Inativo)</span>}</h3>
                        <p className="text-sm text-muted-foreground mt-1.5 uppercase font-bold tracking-widest">{employee.role}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">A Pagar</p>
                        <p className={cn("text-xl font-headline font-black", pending > 0 ? "text-orange-400" : "text-emerald-400")}>
                          {money(pending)}
                        </p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Diária</p>
                        <p className="text-xl font-headline font-black text-white">{money(employee.dailyRate)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2">
                         {isPresentToday ? (
                           <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-3 py-1 font-bold">
                             <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Presente
                           </Badge>
                         ) : (
                           <Badge variant="outline" className="text-muted-foreground border-white/5 px-3 py-1 font-bold">
                             Ausente
                           </Badge>
                         )}
                       </div>
                       <Button 
                         variant="ghost" 
                         size="sm" 
                         className="text-primary hover:bg-primary/10 font-bold gap-2"
                         onClick={() => setHistoryEmployee(employee)}
                       >
                         <History className="h-4 w-4" />
                         Histórico
                       </Button>
                    </div>

                    <Button 
                      disabled={isSaving||employee.active===false||employee.attendance.some(a=>a.date===localDate()&&a.paymentStatus==='Pago')} onClick={() => handleToggleCheckIn(employee.id)}
                      className={cn(
                        "w-full h-12 rounded-xl font-black transition-all",
                        isPresentToday ? "bg-secondary text-foreground hover:bg-destructive hover:text-white" : "bg-primary text-white shadow-lg shadow-primary/20"
                      )}
                    >
                      {isPresentToday ? "Remover Presença Hoje" : "Marcar Presença Hoje"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingEmployee} onOpenChange={() => setEditingEmployee(null)}>
        <DialogContent className="glass-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline">Editar Colaborador</DialogTitle>
          </DialogHeader>
          {editingEmployee && (
            <form onSubmit={onSaveEmployee} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome Completo</Label>
                <Input id="edit-name" name="name" defaultValue={editingEmployee.name} required className="bg-secondary/30 h-12 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-role" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cargo</Label>
                  <Input id="edit-role" name="role" defaultValue={editingEmployee.role} required className="bg-secondary/30 h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-dailyRate" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Valor Diária (R$)</Label>
                  <Input id="edit-dailyRate" name="dailyRate" type="number" defaultValue={editingEmployee.dailyRate} required className="bg-secondary/30 h-12 rounded-xl" />
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" className="w-full h-12 rounded-xl font-bold">Salvar Alterações</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* History & Payment Modal */}
      <Dialog open={!!historyEmployee} onOpenChange={() => setHistoryEmployee(null)}>
        <DialogContent className="glass-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-4 mb-2">
               <Avatar className="h-12 w-12 border border-primary/20">
                  <AvatarImage src={`https://picsum.photos/seed/${historyEmployee?.id}/100/100`} />
                  <AvatarFallback>{historyEmployee?.name.charAt(0)}</AvatarFallback>
               </Avatar>
               <div>
                  <DialogTitle className="text-2xl font-headline">{historyEmployee?.name}</DialogTitle>
                  <DialogDescription className="font-bold text-primary">Histórico de Presenças e Pagamentos</DialogDescription>
               </div>
            </div>
          </DialogHeader>

          <div className="space-y-6 pt-4">
             <div className="flex items-center justify-between p-4 rounded-2xl bg-secondary/20 border border-white/5">
                <div>
                   <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Total Pendente Acumulado</p>
                   <p className="text-3xl font-headline font-black text-orange-400">
                     {money(historyEmployee ? calculatePendingAmount(historyEmployee) : 0)}
                   </p>
                </div>
                <Button 
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl px-6"
                  onClick={async () => {
                    if (historyEmployee && confirm("Confirmar pagamento de "+money(calculatePendingAmount(historyEmployee))+"?") && await payAllAttendance(historyEmployee.id)) {
                      toast({ title: "Pagamento Realizado", description: "Todos os dias foram marcados como pagos." });
                      setHistoryEmployee(null);
                    }
                  }}
                >
                  <CreditCard className="mr-2 h-5 w-5" />
                  Pagar Tudo
                </Button>
             </div>

             <div className="space-y-3">
                <div className="flex items-center justify-between px-2">
                   <h4 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-primary" />
                      Últimos Lançamentos
                   </h4>
                   <Badge variant="outline" className="text-[10px] font-bold">Histórico</Badge>
                </div>

                <div className="grid grid-cols-1 gap-2">
                   {historyEmployee?.attendance.slice().reverse().map((record) => (
                     <div key={record.date} className="flex items-center justify-between p-4 rounded-xl bg-background/40 border border-white/5 hover:bg-background/60 transition-all">
                        <div className="flex items-center gap-4">
                           <div className="bg-primary/10 p-2.5 rounded-xl">
                              <CalendarCheck className="h-5 w-5 text-primary" />
                           </div>
                           <div>
                              <p className="font-bold text-white">
                                {format(new Date(record.date + 'T00:00:00'), "dd 'de' MMMM", { locale: ptBR })}
                              </p>
                              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">Diária: {money(record.rateSnapshot??historyEmployee.dailyRate)} {(record.legacyRate||record.rateSnapshot===undefined)&&<span> · valor legado</span>}</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-4">
                           <Badge className={cn(
                             "px-3 py-1 font-bold",
                             record.paymentStatus === 'Pago' 
                               ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                               : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                           )}>
                              {record.paymentStatus === 'Pago' ? <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> : <AlertCircle className="mr-1.5 h-3.5 w-3.5" />}
                              {record.paymentStatus}
                           </Badge>

                           {record.paymentStatus === 'Pendente' && (
                             <Button 
                               size="sm" 
                               variant="outline" 
                               className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 font-bold"
                               disabled={isSaving} onClick={()=>{if(confirm("Confirmar diária de "+money(record.rateSnapshot??historyEmployee.dailyRate)+"?"))updatePaymentStatus(historyEmployee.id,record.date,'Pago')}}
                             >
                               Marcar Pago
                             </Button>
                           )}
                        </div>
                     </div>
                   ))}

                   {(!historyEmployee?.attendance || historyEmployee.attendance.length === 0) && (
                     <div className="text-center py-10 text-muted-foreground border-2 border-dashed border-white/5 rounded-3xl">
                        <CalendarDays className="h-10 w-10 mx-auto mb-2 opacity-20" />
                        <p className="font-bold uppercase tracking-widest text-xs">Nenhum registro encontrado</p>
                     </div>
                   )}
                </div>
             </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => setHistoryEmployee(null)}>Fechar Histórico</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
