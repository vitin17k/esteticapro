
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
  Check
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
  { label: 'Na Fila', icon: Clock, color: 'border-muted-foreground/30 bg-muted/5 text-muted-foreground' },
  { label: 'Em Lavagem/Serviço', icon: Wrench, color: 'border-orange-500/30 bg-orange-500/5 text-orange-500' },
  { label: 'Pronto para Entrega', icon: PackageCheck, color: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500' },
  { label: 'Entregue', icon: RefreshCw, color: 'border-primary/30 bg-primary/5 text-primary' },
];

const PAYMENT_METHODS: PaymentMethod[] = ['Espécie', 'Pix', 'Crédito', 'Débito'];

export default function FlowPage() {
  const { toast } = useToast();
  const { vehicles, updateVehicle, deleteVehicle } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);
  
  // Estados para o modal de pagamento
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => 
      v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [vehicles, searchTerm]);

  const moveVehicle = (id: string, newStatus: VehicleStatus) => {
    if (newStatus === 'Entregue') {
      setSelectedVehicleId(id);
      setPaymentModalOpen(true);
      return;
    }
    
    updateVehicle(id, { status: newStatus });
    toast({
      title: "Status Atualizado",
      description: `Veículo movido para ${newStatus}`,
    });
  };

  const handleFinalizeDelivery = (method: PaymentMethod) => {
    if (selectedVehicleId) {
      updateVehicle(selectedVehicleId, { 
        status: 'Entregue',
        paymentMethod: method 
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
      toast({
        variant: "destructive",
        title: "Erro ao gerar mensagem",
        description: "Não foi possível gerar a mensagem automática.",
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
            <Input 
              placeholder="Buscar placa ou cliente..." 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-x-auto pb-6">
          {STATUS_COLUMNS.map((col) => (
            <div key={col.label} className="flex flex-col gap-4 min-w-[280px]">
              <div className={cn("flex items-center justify-between p-3 rounded-xl border font-bold shadow-sm", col.color)}>
                <div className="flex items-center gap-2">
                  <col.icon className="h-5 w-5" />
                  {col.label}
                </div>
                <Badge variant="secondary" className="bg-background">
                  {filteredVehicles.filter(v => v.status === col.label).length}
                </Badge>
              </div>

              <div className="flex flex-col gap-3">
                {filteredVehicles
                  .filter(v => v.status === col.label)
                  .map((vehicle) => (
                    <Card key={vehicle.id} className="bg-card border-border hover:border-primary/50 transition-all shadow-sm group">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <Badge className="bg-primary/20 text-primary hover:bg-primary/30 font-bold border-none">
                            {vehicle.plate}
                          </Badge>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => {
                               if (confirm('Remover este veículo?')) deleteVehicle(vehicle.id);
                             }}>
                               <Trash2 className="h-3 w-3" />
                             </Button>
                          </div>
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
                          <div>
                            <p className="text-sm font-bold text-accent">R$ {vehicle.value.toFixed(2)}</p>
                            {vehicle.paymentMethod && (
                              <Badge variant="outline" className="text-[9px] h-4 px-1 border-primary/30 text-primary/70">
                                {vehicle.paymentMethod}
                              </Badge>
                            )}
                          </div>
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
                {filteredVehicles.filter(v => v.status === col.label).length === 0 && (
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

      {/* Modal de Pagamento */}
      <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Finalizar Entrega
            </DialogTitle>
            <DialogDescription>
              Selecione a forma de pagamento utilizada pelo cliente.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-3 py-4">
            {PAYMENT_METHODS.map((method) => (
              <Button
                key={method}
                variant="outline"
                className="h-16 flex flex-col gap-1 font-bold hover:border-primary hover:text-primary transition-all rounded-xl"
                onClick={() => handleFinalizeDelivery(method)}
              >
                {method}
              </Button>
            ))}
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setPaymentModalOpen(false)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
