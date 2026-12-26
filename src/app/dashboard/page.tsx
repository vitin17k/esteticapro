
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
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { balance, cents, isActive, localDate, money, paymentsFor, isLate, statusLabel, dateBR } from '@/lib/order-utils';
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
    label: "Recebimentos",
    color: "hsl(var(--primary))",
  },
};

export default function DashboardPage() {
  const { vehicles, employees } = useData();
  const [mounted, setMounted] = useState(false);
  const [search,setSearch] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = useMemo(() => {
    const today = localDate();
    const allPayments = vehicles.flatMap(paymentsFor);
    const totalForDay = (key:string) => allPayments.filter(p=>localDate(new Date(p.date))===key).reduce((sum,p)=>sum+cents(p.amount),0)/100;
    const dailyRevenue = totalForDay(today);
    const deliveredThisMonth = vehicles.filter(v=>v.status==='Entregue' && localDate(new Date(v.lastStatusUpdate || v.entryDate)).slice(0,7)===today.slice(0,7));
    const ticketMedio = deliveredThisMonth.length ? deliveredThisMonth.reduce((sum,v)=>sum+cents(v.value),0)/100/deliveredThisMonth.length : 0;
    const presentEmployees = employees.filter(e=>e.attendance.some(a=>a.date===today)).length;
    const chartData = Array.from({length:7},(_,i)=>{const date=new Date();date.setDate(date.getDate()-6+i);return {name:date.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),val:totalForDay(localDate(date))}});
    return {totalInYard:vehicles.filter(isActive).length,dailyRevenue,ticketMedio,presentEmployees,chartData,outstanding:vehicles.filter(v=>v.status!=='Cancelado').reduce((sum,v)=>sum+cents(balance(v)),0)/100,late:vehicles.filter(v=>isLate(v)).length,lastEntries:[...vehicles].sort((a,b)=>b.lastStatusUpdate.localeCompare(a.lastStatusUpdate)).slice(0,5),yard:vehicles.filter(isActive).sort((a,b)=>(a.dueDate||"9999").localeCompare(b.dueDate||"9999"))};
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

        <Card className="glass-card"><CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <Button asChild className="h-12 rounded-xl"><Link href="/vehicles/new">＋ Nova ordem de serviço</Link></Button>
          <form className="flex flex-1 gap-2" action="/flow"><Input name="plate" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar placa, cliente ou telefone" aria-label="Buscar placa, cliente ou telefone" className="h-12"/><Button type="submit" variant="secondary" className="h-12">Buscar</Button></form>
        </CardContent></Card>
        {/* Metric Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Recebido hoje"
            value={`R$ ${stats.dailyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            icon={Wallet}
            color="text-primary"
            description="Pagamentos registrados hoje"
          />
          <MetricCard
            title="Ticket Médio"
            value={`R$ ${stats.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            icon={Target}
            color="text-accent"
            description="Por ordem entregue neste mês"
          />
          <MetricCard
            title="Veículos Ativos"
            value={stats.totalInYard.toString()}
            icon={Car}
            color="text-orange-500"
            description="Inclui agendados e prontos"
          />
          <MetricCard
            title="Equipe presente"
            value={`${stats.presentEmployees}/${employees.length}`}
            icon={Users}
            color="text-emerald-500"
            description="Check-in realizado"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MetricCard title="A receber" value={money(stats.outstanding)} icon={Wallet} color="text-orange-500" description="Saldo das ordens não canceladas"/>
          <MetricCard title="Atrasados" value={String(stats.late)} icon={CalendarDays} color="text-orange-500" description="Previsão vencida"/>
        </div>
        <Card className="glass-card"><CardHeader className="flex flex-row justify-between items-center"><CardTitle>Próximas entregas</CardTitle><Button variant="secondary" asChild><Link href="/flow">Ver pátio</Link></Button></CardHeader><CardContent className="space-y-2">{stats.yard.length?stats.yard.map(v=><Link key={v.id} href={'/vehicles/new?edit='+encodeURIComponent(v.id)} className={cn("block p-3 rounded-xl border bg-secondary/20",isLate(v)&&"border-red-500/60")}><div className="flex justify-between gap-2"><b>{v.plate} · {v.model||'Veículo'}</b><span className={isLate(v)?"text-red-400":"text-accent"}>{isLate(v)?"Atrasado · ":""}{dateBR(v.dueDate)}</span></div><div className="text-xs text-muted-foreground mt-1">{v.services.join(', ')} · {statusLabel(v.status)} · Saldo {money(balance(v))}</div></Link>):<p className="text-muted-foreground text-sm">Nenhum veículo em atendimento.</p>}</CardContent></Card>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="font-headline text-2xl">Recebimentos dos últimos 7 dias</CardTitle>
                <p className="text-sm text-muted-foreground">Valores efetivamente registrados, sem simulações</p>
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
                        <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{statusLabel(v.status)}</span>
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
