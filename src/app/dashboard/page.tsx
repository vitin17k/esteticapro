
"use client"

import React, { useMemo, useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  TrendingUp, 
  Car, 
  Clock, 
  CheckCircle2, 
  Wallet,
  ArrowUpRight,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/context/data-context';
import { cn } from '@/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer 
} from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

function KPICard({ title, value, icon: Icon, color, trend }: { title: string, value: string, icon: any, color: string, trend?: string }) {
  return (
    <Card className="bg-card border-border shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("p-2 rounded-xl bg-muted")}>
            <Icon className={cn("h-6 w-6", color)} />
          </div>
          {trend && <span className="text-[10px] font-bold text-accent px-1.5 py-0.5 rounded bg-accent/10">{trend}</span>}
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <p className="text-3xl font-headline font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

const chartConfig = {
  val: {
    label: "Faturamento",
    color: "hsl(var(--primary))",
  },
};

export default function DashboardPage() {
  const { vehicles, employees } = useData();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const stats = useMemo(() => {
    const totalInYard = vehicles.filter(v => v.status !== 'Entregue').length;
    const inProgress = vehicles.filter(v => v.status === 'Em Lavagem/Serviço').length;
    const ready = vehicles.filter(v => v.status === 'Pronto para Entrega').length;
    
    // Faturamento baseado apenas em veículos entregues
    const deliveredVehicles = vehicles.filter(v => v.status === 'Entregue');
    const dailyRevenue = deliveredVehicles.reduce((acc, curr) => acc + curr.value, 0);
    
    // Presença de funcionários hoje
    const today = new Date().toISOString().split('T')[0];
    const presentEmployees = employees.filter(e => e.attendance.includes(today)).length;
    
    // Dados simulados para o gráfico baseados no faturamento real + histórico estático
    const chartData = [
      { name: 'Seg', val: 1200 },
      { name: 'Ter', val: 1900 },
      { name: 'Qua', val: 1500 },
      { name: 'Qui', val: 2100 },
      { name: 'Hoje', val: dailyRevenue || 1000 },
    ];

    return {
      totalInYard,
      inProgress,
      ready,
      dailyRevenue,
      presentEmployees,
      chartData,
      lastEntries: vehicles.slice(0, 5)
    };
  }, [vehicles, employees]);

  if (!mounted) return null;

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold">Painel de Controle 📊</h1>
            <p className="text-muted-foreground">Visão geral do seu negócio em tempo real.</p>
          </div>
          <Badge variant="outline" className="w-fit text-accent border-accent/30 py-1 px-3 bg-accent/5">
            <TrendingUp className="mr-1 h-4 w-4" />
            Operação Ativa
          </Badge>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard 
            title="Faturamento (Entregues)" 
            value={`R$ ${stats.dailyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            icon={Wallet} 
            color="text-accent" 
            trend="Total do dia"
          />
          <KPICard 
            title="Veículos no Pátio" 
            value={stats.totalInYard.toString()} 
            icon={Car} 
            color="text-primary" 
          />
          <KPICard 
            title="Prontos p/ Entrega" 
            value={stats.ready.toString()} 
            icon={CheckCircle2} 
            color="text-emerald-400" 
          />
          <KPICard 
            title="Equipe Presente" 
            value={`${stats.presentEmployees}/${employees.length}`} 
            icon={Users} 
            color="text-orange-400" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 bg-card border-border overflow-hidden">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Desempenho Semanal</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="val" fill="var(--color-val)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-headline text-xl">Últimas Atividades</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.lastEntries.map((v) => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 hover:bg-secondary/40 transition-colors">
                  <div className="flex gap-3 items-center">
                    <div className={cn(
                      "p-2 rounded-lg",
                      v.status === 'Entregue' ? "bg-emerald-500/10 text-emerald-400" : "bg-primary/10 text-primary"
                    )}>
                      <Car className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold leading-none">{v.model}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{v.status}</p>
                        {v.paymentMethod && (
                          <Badge variant="outline" className="text-[8px] h-3 px-1 border-accent/30 text-accent/70 leading-none">
                            {v.paymentMethod}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">R$ {v.value.toFixed(0)}</p>
                    <ArrowUpRight className="h-3 w-3 ml-auto text-muted-foreground opacity-50" />
                  </div>
                </div>
              ))}
              {stats.lastEntries.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-sm text-muted-foreground">Sem movimentações recentes.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
