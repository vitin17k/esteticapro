
"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Settings as SettingsIcon, 
  Building2, 
  Phone, 
  Bell, 
  Palette, 
  Save,
  Plus,
  Trash2,
  ListChecks
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/context/data-context';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  const { toast } = useToast();
  const { company, services, addService, updateService, deleteService, updateCompany } = useData();
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    updateCompany({
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
    });
    toast({ title: "Configurações Salvas" });
  };

  const handleAddService = () => {
    if (!newServiceName || !newServicePrice) return;
    addService({
      id: Math.random().toString(36).substr(2, 9),
      name: newServiceName,
      price: parseFloat(newServicePrice)
    });
    setNewServiceName('');
    setNewServicePrice('');
    toast({ title: "Serviço Adicionado" });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="font-headline text-3xl font-bold">Configurações</h1>
          <p className="text-muted-foreground">Personalize sua estética, serviços e equipe.</p>
        </header>

        <div className="space-y-6">
          {/* Dados da Empresa */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Dados da Estética
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveCompany} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome da Estética</Label>
                    <Input id="name" name="name" defaultValue={company.name} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">WhatsApp de Contato</Label>
                    <Input id="phone" name="phone" defaultValue={company.phone} required />
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" className="bg-primary text-white font-bold h-10 px-6 rounded-xl">
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Dados
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Gestão de Serviços */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-accent" />
                Tipos de Serviço
              </CardTitle>
              <CardDescription>Defina quais serviços você oferece e seus preços base.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 space-y-1">
                  <Input 
                    placeholder="Nome do serviço (Ex: Lavagem de Motor)" 
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                  />
                </div>
                <div className="w-full sm:w-32">
                  <Input 
                    type="number" 
                    placeholder="R$ 0,00" 
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddService} className="bg-accent text-accent-foreground font-bold">
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar
                </Button>
              </div>

              <Separator className="bg-border/50" />

              <div className="space-y-3">
                {services.map(service => (
                  <div key={service.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30 border border-border/50 group">
                    <div className="flex-1">
                      <p className="font-bold">{service.name}</p>
                      <p className="text-xs text-muted-foreground">Valor sugerido: R$ {service.price.toFixed(2)}</p>
                    </div>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        if (confirm(`Remover ${service.name}?`)) deleteService(service.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Preferências */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase flex items-center gap-2">
                  <Bell className="h-4 w-4 text-orange-400" />
                  Notificações
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Avisos de pátio cheio</Label>
                    <p className="text-[10px] text-muted-foreground">Notificar ao atingir 10 carros.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  Interface
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Modo Escuro</Label>
                    <p className="text-[10px] text-muted-foreground">Sempre ativado.</p>
                  </div>
                  <Switch defaultChecked disabled />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
