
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
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import { VehicleCategory } from '@/lib/types';

const DAMAGE_PARTS = [
  'Capô', 'Para-choque Dianteiro', 'Teto', 'Porta Dianteira Esq.', 
  'Porta Traseira Esq.', 'Para-lama Dianteiro Esq.', 'Para-lama Traseiro Esq.',
  'Porta Dianteira Dir.', 'Porta Traseira Dir.', 'Para-lama Dianteiro Dir.',
  'Para-lama Traseiro Dir.', 'Tampa Porta-malas', 'Para-choque Traseiro',
  'Roda Dianteira Esq.', 'Roda Traseira Esq.', 'Interior', 'Parabrisa'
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

  const toggleDamage = (part: string) => {
    setDamages(prev => 
      prev.includes(part) ? prev.filter(p => p !== part) : [...prev, part]
    );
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
      damages: damages.map(d => ({ part: d, type: 'Avaria registrada' })),
    };

    addVehicle(newVehicle);
    
    toast({
      title: "Veículo Cadastrado!",
      description: `${newVehicle.model} entrou na fila.`,
    });
    router.push('/flow');
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="font-headline text-3xl font-bold">Nova Entrada</h1>
          <p className="text-muted-foreground">Cadastre um novo veículo e defina os serviços.</p>
        </header>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Dados do Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName">Nome Completo</Label>
                  <Input id="clientName" name="clientName" placeholder="Ex: João Silva" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientPhone">WhatsApp</Label>
                  <Input id="clientPhone" name="clientPhone" placeholder="(11) 99999-9999" required />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Car className="h-5 w-5 text-primary" />
                  Dados do Veículo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="plate">Placa</Label>
                    <Input id="plate" name="plate" placeholder="ABC-1234" required className="uppercase font-bold tracking-widest" />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="make">Marca</Label>
                    <Input id="make" name="make" placeholder="Ex: Toyota" required />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="model">Modelo</Label>
                    <Input id="model" name="model" placeholder="Ex: Corolla" required />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="category">Categoria</Label>
                    <Select name="category" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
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
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ListChecks className="h-5 w-5 text-primary" />
                    Serviços
                  </div>
                  <Badge variant="outline" className="text-accent border-accent">Total: R$ {totalValue.toFixed(2)}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {services.map(service => (
                    <Badge 
                      key={service.id} 
                      variant={selectedServices.includes(service.name) ? 'default' : 'outline'}
                      className="cursor-pointer py-2 px-3 text-xs"
                      onClick={() => toggleService(service.name, service.price)}
                    >
                      {service.name}
                    </Badge>
                  ))}
                </div>
                <div className="pt-2">
                  <Label htmlFor="price">Ajustar Valor Final (R$)</Label>
                  <Input 
                    id="price" 
                    name="price" 
                    type="number" 
                    placeholder="0,00" 
                    className="text-xl font-bold h-12"
                    defaultValue={totalValue || ''}
                    key={totalValue}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                  Checklist de Avarias
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 h-40 overflow-y-auto pr-2 border border-border rounded-lg p-3 bg-background/50">
                  {DAMAGE_PARTS.map(part => (
                    <div key={part} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`damage-${part}`} 
                        checked={damages.includes(part)}
                        onCheckedChange={() => toggleDamage(part)}
                      />
                      <label htmlFor={`damage-${part}`} className="text-xs font-medium cursor-pointer">
                        {part}
                      </label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Button type="submit" className="w-full h-14 bg-primary text-white font-bold text-lg rounded-xl shadow-lg shadow-primary/20">
              <Save className="mr-2 h-6 w-6" />
              Salvar e Entrar no Fluxo
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
