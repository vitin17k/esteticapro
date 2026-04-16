
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Car, 
  User, 
  ListChecks, 
  AlertTriangle,
  Save,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import { VehicleCategory } from '@/lib/types';

const DAMAGE_PARTS = [
  'Capô', 'Para-choque Dianteiro', 'Teto', 'Porta Dianteira Esq.', 
  'Porta Traseira Esq.', 'Para-lama Dianteiro Esq.', 'Para-lama Traseiro Esq.',
  'Porta Dianteira Dir.', 'Porta Traseira Dir.', 'Para-lama Dianteiro Dir.',
  'Para-lama Traseiro Dir.', 'Tampa Porta-malas', 'Para-choque Traseiro',
  'Interior', 'Parabrisa'
];

export default function NewVehiclePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { services, addVehicle } = useData();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [damages, setDamages] = useState<string[]>([]);
  const [totalValue, setTotalValue] = useState<number>(0);

  const toggleService = (serviceName: string, price: number) => {
    setSelectedServices(prev => {
      if (prev.includes(serviceName)) {
        setTotalValue(v => v - price);
        return prev.filter(s => s !== serviceName);
      } else {
        setTotalValue(v => v + price);
        return [...prev, serviceName];
      }
    });
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newVehicle = {
      id: Math.random().toString(36).substr(2, 9),
      plate: (formData.get('plate') as string).toUpperCase(),
      clientName: formData.get('clientName') as string,
      clientPhone: formData.get('clientPhone') as string,
      make: formData.get('make') as string,
      model: formData.get('model') as string,
      category: formData.get('category') as VehicleCategory,
      services: selectedServices,
      value: parseFloat(formData.get('price') as string) || totalValue,
      status: 'Na Fila' as const,
      entryDate: new Date().toISOString(),
      lastStatusUpdate: new Date().toISOString(),
      damages: damages.map(d => ({ part: d, type: 'Avaria registrada' })),
      observations: formData.get('observations') as string,
    };

    addVehicle(newVehicle);
    toast({ title: "Check-in Realizado", description: "Veículo entrou no fluxo com sucesso." });
    router.push('/flow');
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-4xl font-bold tracking-tight">Check-in de <span className="text-primary">Entrada</span></h1>
            <p className="text-muted-foreground text-lg">Iniciando um novo ciclo de cuidado automotivo.</p>
          </div>
          <ClipboardList className="h-10 w-10 text-primary opacity-20" />
        </header>

        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Dados e Cliente */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-3">
                  <User className="h-5 w-5 text-primary" />
                  Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome Completo</Label>
                  <Input id="clientName" name="clientName" placeholder="Ex: Ricardo Santos" required className="bg-secondary/30 h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientPhone" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">WhatsApp</Label>
                  <Input id="clientPhone" name="clientPhone" placeholder="(11) 98888-7777" required className="bg-secondary/30 h-12 rounded-xl" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-3">
                  <Car className="h-5 w-5 text-primary" />
                  Veículo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="plate" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Placa</Label>
                  <Input id="plate" name="plate" placeholder="MER-COSUL" required className="bg-secondary/30 h-12 rounded-xl uppercase font-black tracking-widest text-xl text-center" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="make" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Marca</Label>
                    <Input id="make" name="make" placeholder="Ex: BMW" required className="bg-secondary/30" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="model" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Modelo</Label>
                    <Input id="model" name="model" placeholder="Ex: 320i" required className="bg-secondary/30" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Categoria</Label>
                  <Select name="category" required>
                    <SelectTrigger className="bg-secondary/30 h-12 rounded-xl">
                      <SelectValue placeholder="Selecione o porte" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hatch">Hatch</SelectItem>
                      <SelectItem value="Sedan">Sedan</SelectItem>
                      <SelectItem value="SUV">SUV</SelectItem>
                      <SelectItem value="Caminhonete">Caminhonete</SelectItem>
                      <SelectItem value="Moto">Moto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Serviços e Avarias */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-3">
                  <ListChecks className="h-5 w-5 text-primary" />
                  Seleção de Serviços
                </CardTitle>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Previsto</p>
                  <p className="text-2xl font-black text-accent">R$ {totalValue.toFixed(2)}</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {services.map(service => (
                    <div 
                      key={service.id} 
                      onClick={() => toggleService(service.name, service.price)}
                      className={cn(
                        "p-4 rounded-2xl border transition-all cursor-pointer group flex flex-col justify-between h-24",
                        selectedServices.includes(service.name) 
                          ? "bg-primary border-primary shadow-lg shadow-primary/20" 
                          : "bg-secondary/20 border-white/5 hover:border-primary/50"
                      )}
                    >
                      <span className={cn("font-bold text-sm", selectedServices.includes(service.name) ? "text-white" : "text-foreground")}>{service.name}</span>
                      <span className={cn("text-[10px] font-black", selectedServices.includes(service.name) ? "text-white/80" : "text-muted-foreground")}>R$ {service.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                   <Label htmlFor="price" className="text-[10px] font-black uppercase tracking-widest text-primary mb-2 block">Ajuste de Valor Final</Label>
                   <Input id="price" name="price" type="number" placeholder={totalValue.toString()} className="bg-transparent border-none text-3xl font-black p-0 h-auto focus-visible:ring-0" />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Checklist Avarias
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                    {DAMAGE_PARTS.map(part => (
                      <div key={part} className="flex items-center space-x-3 p-2 rounded-xl bg-secondary/20 hover:bg-secondary/40 transition-colors">
                        <Checkbox 
                          id={`damage-${part}`} 
                          checked={damages.includes(part)}
                          onCheckedChange={() => setDamages(prev => prev.includes(part) ? prev.filter(p => p !== part) : [...prev, part])}
                        />
                        <label htmlFor={`damage-${part}`} className="text-[10px] font-black uppercase tracking-wider cursor-pointer flex-1">
                          {part}
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-3">
                    <ClipboardList className="h-5 w-5 text-muted-foreground" />
                    Observações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea name="observations" placeholder="Relate itens deixados no veículo ou solicitações especiais..." className="bg-secondary/30 min-h-[120px] rounded-xl border-white/5" />
                </CardContent>
              </Card>
            </div>

            <Button type="submit" className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black text-xl rounded-2xl shadow-xl shadow-primary/20 group transition-all">
              Salvar e Iniciar Ciclo
              <ChevronRight className="ml-2 h-6 w-6 group-hover:translate-x-2 transition-transform" />
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
