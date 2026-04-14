
"use client"

import React, { useMemo } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  TrendingUp, 
  Car, 
  Clock, 
  CheckCircle2, 
  Wallet,
  ArrowUpRight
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

const CHART_DATA = [
  { name: 'Seg', val: 1200 },
  { name: 'Ter', val: 1900 },
  { name: 'Qua', val: 1500 },
  { name: 'Qui', val: 2100 },
  { name: 'Sex', val: 2800 },
  { name: 'Sáb', val: 3500 },
];

const chartConfig = {
  val: {
    label: "Faturamento",
    color: "hsl(var(--primary))",
  },
};

export default function DashboardPage() {
  const { vehicles } = useData();
  
  // Otimização: Memoização dos cálculos para evitar re-calculo em cada render
  const stats = useMemo(() => {
    const totalInYard = vehicles.filter(v => v.status !== 'Entregue').length;
    const inProgress = vehicles.filter(v => v.status === 'Em Lavagem/Serviço').length;
    const ready = vehicles.filter(v => v.status === 'Pronto para Entrega').length;
    const delivered = vehicles.filter(v => v.status === 'Entregue');
    const dailyRevenue = delivered.reduce((acc, curr) => acc + curr.value, 0) || 1250;
    
    return {
      totalInYard,
      inProgress,
      ready,
      dailyRevenue,
      lastEntries: vehicles.slice(0, 5)
    };
  }, [vehicles]);

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold">Olá, Admin! 👋</h1>
            <p className="text-muted-foreground">Aqui está o resumo do seu pátio hoje.</p>
          </div>
          <Badge variant="outline" className="w-fit text-accent border-accent/30 py-1 px-3 bg-accent/5">
            <TrendingUp className="mr-1 h-4 w-4" />
            Movimentação: +12% vs ontem
          </Badge>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard 
            title="Faturamento Dia" 
            value={`R$ ${stats.dailyRevenue.toFixed(2)}`} 
            icon={Wallet} 
            color="text-accent" 
            trend="+R$ 200,00"
          />
          <KPICard 
            title="Carros no Pátio" 
            value={stats.totalInYard.toString()} 
            icon={Car} 
            color="text-primary" 
          />
          <KPICard 
            title="Em Serviço" 
            value={stats.inProgress.toString()} 
            icon={Clock} 
            color="text-orange-400" 
          />
          <KPICard 
            title="Prontos" 
            value={stats.ready.toString()} 
            icon={CheckCircle2} 
            color="text-emerald-400" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 bg-card border-border overflow-hidden">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Faturamento Semanal</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CHART_DATA}>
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
              <CardTitle className="font-headline text-xl">Últimas Entradas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.lastEntries.map((v) => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 hover:bg-secondary/40 transition-colors">
                  <div className="flex gap-3 items-center">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <Car className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold leading-none">{v.model}</p>
                      <p className="text-xs text-muted-foreground mt-1">{v.plate} • {v.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{new Date(v.entryDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <ArrowUpRight className="h-4 w-4 ml-auto text-primary opacity-50" />
                  </div>
                </div>
              ))}
              {stats.lastEntries.length === 0 && <p className="text-center text-muted-foreground py-10">Nenhum veículo no momento.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
