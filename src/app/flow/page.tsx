
"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Search, 
  MessageCircle, 
  Car, 
  ArrowRight,
  RefreshCw,
  Clock,
  Wrench,
  PackageCheck
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MOCK_VEHICLES } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { VehicleEntry, VehicleStatus } from '@/lib/types';
import { generateCarReadyWhatsAppMessage } from '@/ai/flows/car-ready-whatsapp-message-generation';
import { useToast } from '@/hooks/use-toast';

const STATUS_COLUMNS: { label: VehicleStatus, icon: any, color: string }[] = [
  { label: 'Na Fila', icon: Clock, color: 'border-muted-foreground/30 bg-muted/5 text-muted-foreground' },
  { label: 'Em Lavagem/Serviço', icon: Wrench, color: 'border-orange-500/30 bg-orange-500/5 text-orange-500' },
  { label: 'Pronto para Entrega', icon: PackageCheck, color: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500' },
  { label: 'Entregue', icon: RefreshCw, color: 'border-primary/30 bg-primary/5 text-primary' },
];

export default function FlowPage() {
  const { toast } = useToast();
  const [vehicles, setVehicles] = useState<VehicleEntry[]>(MOCK_VEHICLES);
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);

  const moveVehicle = (id: string, newStatus: VehicleStatus) => {
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, status: newStatus } : v));
    toast({
      title: "Status Atualizado",
      description: `Veículo movido para ${newStatus}`,
    });
  };

  const handleWhatsAppNotify = async (vehicle: VehicleEntry) => {
    try {
      setLoadingMsg(vehicle.id);
      const result = await generateCarReadyWhatsAppMessage({
        customerName: vehicle.clientName,
        vehicleModel: vehicle.model,
      });
      
      const whatsappUrl = `https://wa.me/${vehicle.clientPhone.replace(/\D/g, '')}?text=${encodeURIComponent(result.whatsappMessage)}`;
      window.open(whatsappUrl, '_blank');
      
      toast({
        title: "Mensagem Gerada",
        description: "Abrindo o WhatsApp...",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao gerar mensagem",
        description: "Não foi possível gerar a mensagem automática no momento.",
      });
    } finally {
      setLoadingMsg(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 h-full flex flex-col">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold">Fluxo de Trabalho</h1>
            <p className="text-muted-foreground">Gerencie o status de cada veículo no pátio.</p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar placa ou cliente..." className="pl-10" />
          </div>
        </header>

        {/* Kanban Board */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-x-auto pb-6">
          {STATUS_COLUMNS.map((col) => (
            <div key={col.label} className="flex flex-col gap-4 min-w-[280px]">
              <div className={cn("flex items-center justify-between p-3 rounded-xl border font-bold shadow-sm", col.color)}>
                <div className="flex items-center gap-2">
                  <col.icon className="h-5 w-5" />
                  {col.label}
                </div>
                <Badge variant="secondary" className="bg-background">
                  {vehicles.filter(v => v.status === col.label).length}
                </Badge>
              </div>

              <div className="flex flex-col gap-3">
                {vehicles
                  .filter(v => v.status === col.label)
                  .map((vehicle) => (
                    <Card key={vehicle.id} className="bg-card border-border hover:border-primary/50 transition-colors shadow-sm cursor-grab active:cursor-grabbing">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <Badge className="bg-primary/20 text-primary hover:bg-primary/30 font-bold border-none">
                            {vehicle.plate}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">{vehicle.category}</span>
                        </div>
                        
                        <div>
                          <p className="font-bold text-lg leading-tight">{vehicle.model}</p>
                          <p className="text-xs text-muted-foreground">{vehicle.clientName}</p>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {vehicle.services.map(s => (
                            <span key={s} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                              {s}
                            </span>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-border flex items-center justify-between">
                          <p className="text-sm font-bold text-accent">R$ {vehicle.value.toFixed(2)}</p>
                          <div className="flex gap-2">
                             {col.label === 'Pronto para Entrega' && (
                               <Button 
                                size="icon" 
                                variant="outline" 
                                className="h-8 w-8 text-emerald-400 border-emerald-400/30 hover:bg-emerald-400/10"
                                onClick={() => handleWhatsAppNotify(vehicle)}
                                disabled={loadingMsg === vehicle.id}
                               >
                                 <MessageCircle className={cn("h-4 w-4", loadingMsg === vehicle.id && "animate-pulse")} />
                               </Button>
                             )}
                             {col.label !== 'Entregue' && (
                               <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8" 
                                onClick={() => {
                                  const nextIdx = STATUS_COLUMNS.findIndex(s => s.label === col.label) + 1;
                                  if (nextIdx < STATUS_COLUMNS.length) moveVehicle(vehicle.id, STATUS_COLUMNS[nextIdx].label);
                                }}
                               >
                                 <ArrowRight className="h-4 w-4" />
                               </Button>
                             )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                {vehicles.filter(v => v.status === col.label).length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-muted-foreground opacity-30">
                    <Car className="h-8 w-8 mb-2" />
                    <span className="text-sm">Vazio</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
