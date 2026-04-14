
"use client"

import React from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { 
  Settings as SettingsIcon, 
  Building2, 
  Phone, 
  Bell, 
  Shield, 
  Save,
  Palette
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { MOCK_COMPANY } from '@/lib/mock-data';

export default function SettingsPage() {
  const { toast } = useToast();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Configurações Salvas",
      description: "As alterações foram aplicadas com sucesso.",
    });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="font-headline text-3xl font-bold">Configurações</h1>
          <p className="text-muted-foreground">Gerencie as informações da sua estética e preferências do sistema.</p>
        </header>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Informações da Empresa */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Dados da Estética
              </CardTitle>
              <CardDescription>Essas informações aparecem nas mensagens enviadas aos clientes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Nome da Estética</Label>
                  <Input id="companyName" defaultValue={MOCK_COMPANY.name} placeholder="Ex: Brilho Elite Detailing" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyPhone">WhatsApp de Contato</Label>
                  <Input id="companyPhone" defaultValue={MOCK_COMPANY.phone} placeholder="(11) 99999-9999" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preferências do Sistema */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                  <Bell className="h-4 w-4 text-accent" />
                  Notificações
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Avisos de pátio cheio</Label>
                    <p className="text-xs text-muted-foreground">Notificar quando atingir 10 carros.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Relatório diário</Label>
                    <p className="text-xs text-muted-foreground">Enviar resumo financeiro por e-mail.</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  Interface
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Modo Escuro</Label>
                    <p className="text-xs text-muted-foreground">Padrão do sistema.</p>
                  </div>
                  <Switch defaultChecked disabled />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Compactar Kanban</Label>
                    <p className="text-xs text-muted-foreground">Mostrar cards menores no fluxo.</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" className="bg-primary text-white font-bold px-8 h-12 rounded-xl shadow-lg shadow-primary/20">
              <Save className="mr-2 h-5 w-5" />
              Salvar Alterações
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
