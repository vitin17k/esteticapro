
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Car, 
  User, 
  Phone, 
  Hash, 
  ListChecks, 
  AlertTriangle,
  Save,
  Plus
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

const DAMAGE_PARTS = [
  'Capô', 'Para-choque Dianteiro', 'Teto', 'Porta Dianteira Esq.', 
  'Porta Traseira Esq.', 'Para-lama Dianteiro Esq.', 'Para-lama Traseiro Esq.',
  'Porta Dianteira Dir.', 'Porta Traseira Dir.', 'Para-lama Dianteiro Dir.',
  'Para-lama Traseiro Dir.', 'Tampa Porta-malas', 'Para-choque Traseiro',
  'Roda Dianteira Esq.', 'Roda Traseira Esq.', 'Interior', 'Parabrisa'
];

const SERVICES = [
  'Lavagem Simples', 'Lavagem Detalhada', 'Polimento', 
  'Higienização Interna', 'Vitrificação', 'Limpeza de Motor'
];

export default function NewVehiclePage() {
  const { toast } = useToast();
  const router = useRouter();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [damages, setDamages] = useState<string[]>([]);

  const toggleService = (service: string) => {
    setSelectedServices(prev => 
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const toggleDamage = (part: string) => {
    setDamages(prev => 
      prev.includes(part) ? prev.filter(p => p !== part) : [...prev, part]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Veículo Cadastrado!",
      description: "O serviço foi adicionado à fila de trabalho.",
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
          {/* Dados do Cliente e Veículo */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Dados do Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Nome Completo</Label>
                    <Input id="clientName" placeholder="Ex: João Silva" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientPhone">WhatsApp</Label>
                    <Input id="clientPhone" placeholder="(11) 99999-9999" required />
                  </div>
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
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="plate">Placa</Label>
                    <Input id="plate" placeholder="ABC-1234" required className="uppercase font-bold tracking-widest" />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="category">Categoria</Label>
                    <Select required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hatch">Hatch</SelectItem>
                        <SelectItem value="sedan">Sedan</SelectItem>
                        <SelectItem value="suv">SUV</SelectItem>
                        <SelectItem value="pick">Caminhonete</SelectItem>
                        <SelectItem value="moto">Moto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="make">Marca</Label>
                    <Input id="make" placeholder="Ex: Toyota" required />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="model">Modelo</Label>
                    <Input id="model" placeholder="Ex: Corolla" required />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Serviços e Avarias */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ListChecks className="h-5 w-5 text-primary" />
                    Serviços
                  </div>
                  <Badge variant="outline" className="text-accent border-accent">R$ 0,00</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {SERVICES.map(service => (
                    <Badge 
                      key={service} 
                      variant={selectedServices.includes(service) ? 'default' : 'outline'}
                      className="cursor-pointer py-2 px-3 text-sm"
                      onClick={() => toggleService(service)}
                    >
                      {service}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 space-y-2">
                  <Label htmlFor="price">Valor do Serviço (R$)</Label>
                  <Input id="price" type="number" placeholder="0,00" className="text-xl font-bold h-12" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                  Checklist de Avarias
                </CardTitle>
                <CardDescription>Marque os itens que já possuem danos ao chegar.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 h-48 overflow-y-auto pr-2 border border-border rounded-lg p-3 bg-background/50">
                  {DAMAGE_PARTS.map(part => (
                    <div key={part} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`damage-${part}`} 
                        checked={damages.includes(part)}
                        onCheckedChange={() => toggleDamage(part)}
                      />
                      <label 
                        htmlFor={`damage-${part}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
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
