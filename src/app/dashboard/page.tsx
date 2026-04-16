
"use client"

import React, { useMemo, useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  TrendingUp, 
  Car, 
  CheckCircle2, 
  Wallet,
  ArrowUpRight,
  Users,
  Target,
  BarChart3,
  CalendarDays
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/context/data-context';
import { cn } from '@/lib/utils';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer 
} from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

function MetricCard({ title, value, icon: Icon, color, trend, description }: { title: string, value: string, icon: any, color: string, trend?: string, description?: string }) {
  return (
    <Card className="glass-card hover:translate-y-[-4px] transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className={cn("p-3 rounded-2xl", color.replace('text', 'bg').replace('-500', '/10'))}>
            <Icon className={cn("h-6 w-6", color)} />
          </div>
          {trend && (
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] font-bold">
              {trend}
            </Badge>
          )}
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-headline font-bold mt-1 tracking-tight">{value}</p>
          {description && <p className="text-[10px] text-muted-foreground mt-1 uppercase font-bold tracking-wider">{description}</p>}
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
    const deliveredVehicles = vehicles.filter(v => v.status === 'Entregue');
    const totalInYard = vehicles.filter(v => v.status !== 'Entregue').length;
    
    // Revenue calculations
    const today = new Date().toISOString().split('T')[0];
    const dailyRevenue = deliveredVehicles
      .filter(v => v.entryDate.startsWith(today))
      .reduce((acc, curr) => acc + curr.value, 0);
    
    const monthlyRevenue = deliveredVehicles.reduce((acc, curr) => acc + curr.value, 0);
    const ticketMedio = deliveredVehicles.length > 0 ? monthlyRevenue / deliveredVehicles.length : 0;
    
    const presentEmployees = employees.filter(e => e.attendance.includes(today)).length;
    
    // Chart data simulation
    const chartData = [
      { name: 'Seg', val: 1200 },
      { name: 'Ter', val: 1900 },
      { name: 'Qua', val: 1500 },
      { name: 'Qui', val: 2100 },
      { name: 'Sex', val: 2800 },
      { name: 'Sáb', val: 3200 },
      { name: 'Hoje', val: dailyRevenue || 1200 },
    ];

    return {
      totalInYard,
      dailyRevenue,
      monthlyRevenue,
      ticketMedio,
      presentEmployees,
      chartData,
      lastEntries: vehicles.slice(0, 5)
    };
  }, [vehicles, employees]);

  if (!mounted) return null;

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-4xl font-bold tracking-tight">Dashboard <span className="text-primary">2.0</span> 🚀</h1>
            <p className="text-muted-foreground">Monitorando a performance da sua estética em tempo real.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="py-1 px-3 bg-secondary/50 border-white/5">
              <CalendarDays className="mr-2 h-4 w-4 text-primary" />
              {new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
            </Badge>
          </div>
        </header>

        {/* Metric Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
            title="Faturamento Hoje" 
            value={`R$ ${stats.dailyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            icon={Wallet} 
            color="text-primary" 
            trend="+12%"
            description="Meta: R$ 2.000,00"
          />
          <MetricCard 
            title="Ticket Médio" 
            value={`R$ ${stats.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            icon={Target} 
            color="text-accent" 
            description="Média por serviço"
          />
          <MetricCard 
            title="Veículos Ativos" 
            value={stats.totalInYard.toString()} 
            icon={Car} 
            color="text-orange-500" 
            description="Dentro da oficina"
          />
          <MetricCard 
            title="Equipe On" 
            value={`${stats.presentEmployees}/${employees.length}`} 
            icon={Users} 
            color="text-emerald-500" 
            description="Check-in realizado"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="font-headline text-2xl">Fluxo de Faturamento</CardTitle>
                <p className="text-sm text-muted-foreground">Desempenho financeiro semanal</p>
              </div>
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[350px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.chartData}>
                    <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-val)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-val)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
                    <XAxis dataKey="name" stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="val" stroke="var(--color-val)" fillOpacity={1} fill="url(#colorVal)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Atividades</CardTitle>
              <p className="text-sm text-muted-foreground">Últimas movimentações</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.lastEntries.map((v) => (
                <div key={v.id} className="group flex items-center justify-between p-4 rounded-2xl bg-secondary/20 border border-white/5 hover:bg-secondary/40 transition-all">
                  <div className="flex gap-4 items-center">
                    <div className={cn(
                      "p-3 rounded-xl shadow-inner",
                      v.status === 'Entregue' ? "bg-emerald-500/10 text-emerald-400" : "bg-primary/10 text-primary"
                    )}>
                      <Car className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-lg leading-none">{v.model}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{v.status}</span>
                        {v.paymentMethod && (
                          <Badge variant="outline" className="text-[8px] h-4 px-1 border-primary/20 text-primary bg-primary/5">
                            {v.paymentMethod}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white">R$ {v.value.toFixed(0)}</p>
                    <ArrowUpRight className="h-3 w-3 ml-auto text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
