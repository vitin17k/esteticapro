
"use client"

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Search, 
  MessageCircle, 
  Car, 
  ArrowRight,
  RefreshCw,
  Clock,
  Wrench,
  PackageCheck,
  Trash2,
  Wallet,
  Calendar
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { VehicleEntry, VehicleStatus, PaymentMethod } from '@/lib/types';
import { generateCarReadyWhatsAppMessage } from '@/ai/flows/car-ready-whatsapp-message-generation';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";

const STATUS_COLUMNS: { label: VehicleStatus, icon: any, color: string }[] = [
  { label: 'Na Fila', icon: Clock, color: 'text-muted-foreground border-muted/20' },
  { label: 'Em Lavagem/Serviço', icon: Wrench, color: 'text-orange-400 border-orange-400/20' },
  { label: 'Pronto para Entrega', icon: PackageCheck, color: 'text-emerald-400 border-emerald-400/20' },
  { label: 'Entregue', icon: RefreshCw, color: 'text-primary border-primary/20' },
];

const PAYMENT_METHODS: PaymentMethod[] = ['Espécie', 'Pix', 'Crédito', 'Débito'];

export default function FlowPage() {
  const { toast } = useToast();
  const { vehicles, updateVehicle, deleteVehicle } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);
  
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => 
      v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [vehicles, searchTerm]);

  const getTimeInStatus = (vehicle: VehicleEntry) => {
    const start = new Date(vehicle.lastStatusUpdate || vehicle.entryDate).getTime();
    const now = new Date().getTime();
    const diffMinutes = Math.floor((now - start) / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m`;
    const hours = Math.floor(diffMinutes / 60);
    return `${hours}h ${diffMinutes % 60}m`;
  };

  const moveVehicle = (id: string, newStatus: VehicleStatus) => {
    if (newStatus === 'Entregue') {
      setSelectedVehicleId(id);
      setPaymentModalOpen(true);
      return;
    }
    
    updateVehicle(id, { 
      status: newStatus,
      lastStatusUpdate: new Date().toISOString()
    });
    toast({
      title: "Status Atualizado",
      description: `Veículo movido para ${newStatus}`,
    });
  };

  const handleFinalizeDelivery = (method: PaymentMethod) => {
    if (selectedVehicleId) {
      updateVehicle(selectedVehicleId, { 
        status: 'Entregue',
        paymentMethod: method,
        lastStatusUpdate: new Date().toISOString()
      });
      toast({
        title: "Veículo Entregue",
        description: `Pagamento registrado via ${method}`,
      });
      setPaymentModalOpen(false);
      setSelectedVehicleId(null);
    }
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
      
      toast({ title: "Mensagem Gerada", description: "Abrindo o WhatsApp..." });
    } catch (error) {
      toast({ variant: "destructive", title: "Erro na IA" });
    } finally {
      setLoadingMsg(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-4xl font-bold tracking-tight">Fluxo de Trabalho 📊</h1>
            <p className="text-muted-foreground">Arraste e gerencie o progresso operacional.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Placa, cliente ou modelo..." 
              className="pl-12 h-12 bg-secondary/50 border-white/5 rounded-2xl" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-x-auto pb-6 scrollbar-hide">
          {STATUS_COLUMNS.map((col) => (
            <div key={col.label} className="flex flex-col gap-6 min-w-[300px]">
              <div className={cn("flex items-center justify-between p-4 rounded-2xl border bg-secondary/20 font-bold", col.color)}>
                <div className="flex items-center gap-2">
                  <col.icon className="h-5 w-5" />
                  <span className="tracking-tight">{col.label}</span>
                </div>
                <Badge variant="secondary" className="bg-background/50 rounded-lg">
                  {filteredVehicles.filter(v => v.status === col.label).length}
                </Badge>
              </div>

              <div className="flex flex-col gap-4">
                {filteredVehicles
                  .filter(v => v.status === col.label)
                  .map((vehicle) => (
                    <Card key={vehicle.id} className="glass-card hover:border-primary/50 transition-all duration-300 group">
                      <CardContent className="p-5 space-y-4">
                        <div className="flex justify-between items-start">
                          <Badge className="bg-primary/20 text-primary hover:bg-primary/30 font-black border-none px-2 py-1 rounded-lg">
                            {vehicle.plate}
                          </Badge>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10" onClick={() => {
                               if (confirm('Remover veículo?')) deleteVehicle(vehicle.id);
                             }}>
                               <Trash2 className="h-3.5 w-3.5" />
                             </Button>
                          </div>
                        </div>
                        
                        <div>
                          <p className="font-black text-xl leading-tight tracking-tight">{vehicle.model}</p>
                          <p className="text-sm text-muted-foreground mt-0.5">{vehicle.clientName}</p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {vehicle.services.map(s => (
                            <span key={s} className="text-[10px] bg-primary/5 px-2 py-1 rounded-md text-primary/80 font-bold uppercase tracking-wider">
                              {s}
                            </span>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                          <div className="flex flex-col">
                            <p className="text-sm font-black text-accent">R$ {vehicle.value.toFixed(2)}</p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-[10px] text-muted-foreground font-bold">{getTimeInStatus(vehicle)}</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                             {col.label === 'Pronto para Entrega' && (
                               <Button 
                                size="icon" 
                                variant="outline" 
                                className="h-10 w-10 rounded-xl text-emerald-400 border-emerald-400/30 hover:bg-emerald-400/10 shadow-lg shadow-emerald-500/10"
                                onClick={() => handleWhatsAppNotify(vehicle)}
                                disabled={loadingMsg === vehicle.id}
                               >
                                 <MessageCircle className={cn("h-5 w-5", loadingMsg === vehicle.id && "animate-pulse")} />
                               </Button>
                             )}
                             {col.label !== 'Entregue' && (
                               <Button 
                                size="icon" 
                                variant="secondary" 
                                className="h-10 w-10 rounded-xl bg-primary text-white hover:bg-primary/80 shadow-lg shadow-primary/20" 
                                onClick={() => {
                                  const nextIdx = STATUS_COLUMNS.findIndex(s => s.label === col.label) + 1;
                                  if (nextIdx < STATUS_COLUMNS.length) moveVehicle(vehicle.id, STATUS_COLUMNS[nextIdx].label);
                                }}
                               >
                                 <ArrowRight className="h-5 w-5" />
                               </Button>
                             )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                {filteredVehicles.filter(v => v.status === col.label).length === 0 && (
                  <div className="border-2 border-dashed border-white/5 rounded-3xl p-10 flex flex-col items-center justify-center text-muted-foreground/20">
                    <Car className="h-10 w-10 mb-3" />
                    <span className="text-xs font-bold uppercase tracking-widest">Coluna Vazia</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
        <DialogContent className="glass-card max-w-sm border-white/10">
          <DialogHeader className="space-y-3">
            <div className="mx-auto bg-primary/10 p-3 rounded-2xl w-fit">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-headline text-center">Finalizar Entrega</DialogTitle>
            <DialogDescription className="text-center">
              Como o cliente realizou o pagamento hoje?
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-6">
            {PAYMENT_METHODS.map((method) => (
              <Button
                key={method}
                variant="outline"
                className="h-20 flex flex-col gap-2 font-black text-xs hover:border-primary hover:text-primary transition-all rounded-2xl bg-secondary/50 border-white/5"
                onClick={() => handleFinalizeDelivery(method)}
              >
                {method}
              </Button>
            ))}
          </div>

          <DialogFooter>
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => setPaymentModalOpen(false)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
