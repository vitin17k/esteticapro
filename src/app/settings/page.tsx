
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
import { money } from "@/lib/order-utils";
import { parseBackup, Backup } from "@/lib/backup";
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  const { toast } = useToast();
  const { company, services, vehicles, employees, isLoaded, isSaving, cloud, demo, localImportAvailable, importLocal, importBackup: saveBackup, addService, updateService, deleteService, updateCompany } = useData();
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [minutes,setMinutes] = useState('60');
  const [editing,setEditing] = useState<string|null>(null);
  const [backupError,setBackupError] = useState('');
  function exportBackup(){
    const backup:Backup={format:'esteticapro-backup-v1',vehicles,employees,services,company};
    const url=URL.createObjectURL(new Blob([JSON.stringify(backup)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='esteticapro-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast({title:'Backup exportado'});
  }
  async function importBackup(e:React.ChangeEvent<HTMLInputElement>){
    const file=e.target.files?.[0];e.target.value='';if(!file)return;setBackupError('');
    try{
      const backup=parseBackup(await file.text());
      if(!confirm('Substituir os dados atuais por '+backup.vehicles.length+' ordens do backup? Uma cópia dos dados atuais será baixada.'))return;
      exportBackup();
      if(!await saveBackup(backup))throw Error('Falha ao gravar');
      toast({title:'Backup restaurado'});
    }catch {setBackupError('Arquivo inválido ou armazenamento insuficiente. O backup não foi restaurado.')}
  }

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    if(!await updateCompany({
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
    }))return;
    toast({ title: "Configurações Salvas" });
  };

  const handleAddService = async () => {
    const price=Number(newServicePrice), duration=Number(minutes);
    if(!isLoaded||!newServiceName.trim()||!newServicePrice.trim()||!Number.isFinite(price)||price<0||!Number.isInteger(duration)||duration<1){toast({variant:'destructive',title:'Informe nome, preço e duração válidos'});return}
    const values={name:newServiceName.trim(),price,durationMinutes:duration};
    if(!(editing?await updateService(editing,values):await addService({id:crypto.randomUUID(),...values,active:true})))return;
    setEditing(null);setNewServiceName('');setNewServicePrice('');setMinutes('60');
    toast({title:'Serviço salvo'});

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
              <form key={company.name+"|"+company.phone} onSubmit={handleSaveCompany} className="space-y-4">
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
                    aria-label="Nome do serviço" placeholder="Nome do serviço (Ex: Lavagem de Motor)"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                  />
                </div>
                <div className="w-full sm:w-32">
                  <Input
                    type="number" min="0" step="0.01"
                    aria-label="Preço padrão" placeholder="R$ 0,00"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                  />
                </div>
                <Input type="number" min="1" aria-label="Duração em minutos" value={minutes} onChange={e=>setMinutes(e.target.value)} className="sm:w-24" placeholder="Min"/>
                <Button disabled={!isLoaded||isSaving} onClick={handleAddService} className="bg-accent text-accent-foreground font-bold">
                  <Plus className="mr-2 h-4 w-4" />
                  {editing?'Salvar':'Adicionar'}
                </Button>
              </div>

              <Separator className="bg-border/50" />

              <div className="space-y-3">
                {services.map(service => (
                  <div key={service.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30 border border-border/50 group">
                    <div className="flex-1">
                      <p className="font-bold">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{money(service.price)} · {service.durationMinutes||"—"} min · {service.active===false?"Inativo":"Ativo"}</p>
                    </div>
                    <div className="flex gap-1"><Button size="sm" variant="ghost" onClick={()=>{setEditing(service.id);setNewServiceName(service.name);setNewServicePrice(String(service.price));setMinutes(String(service.durationMinutes||60))}}>Editar</Button>
                    <Button size="sm" variant="outline" onClick={()=>service.active===false?updateService(service.id,{active:true}):deleteService(service.id)}>{service.active===false?'Ativar':'Desativar'}</Button></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card"><CardHeader><CardTitle>Dados e backup</CardTitle><CardDescription>{cloud?"Registros protegidos por sua conta no Supabase. Use a mesma conta em outros dispositivos. Atualize o painel para obter alterações recentes.":"Modo de demonstração local: registros somente neste navegador."}</CardDescription></CardHeader><CardContent className="space-y-3"><p className="text-sm text-muted-foreground">Exporte periodicamente para ter uma cópia independente. O arquivo contém placas, telefones e fotos em texto recuperável, portanto guarde-o em local seguro. Restaurar substitui os dados atuais; não combina históricos.</p><Button disabled={!isLoaded||isSaving} onClick={exportBackup}>Exportar backup</Button>{cloud&&localImportAvailable&&<div className="rounded-xl p-3 border border-primary/30 space-y-2"><p className="text-sm">Foram encontrados registros da versão local neste navegador. A cópia para o banco é opcional e não apaga os registros locais. Exporte os dados atuais da conta antes de substituir.</p><Button variant="outline" disabled={isSaving} onClick={async()=>{if(confirm('Copiar os dados locais para esta conta? Isso substitui os dados atuais na nuvem. Uma cópia será baixada antes.')){exportBackup();if(await importLocal())toast({title:'Dados locais copiados para o banco'})}}}>Importar registros antigos deste navegador</Button></div>}<div><Label htmlFor="restoreFile">Restaurar backup (.json)</Label><Input id="restoreFile" type="file" accept=".json,application/json" onChange={importBackup}/></div>{backupError&&<p role="alert" className="text-red-400">{backupError}</p>}</CardContent></Card>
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
                    <p className="text-[10px] text-muted-foreground">Exibir alerta dentro do aplicativo quando atingir a capacidade.</p>
                  </div>
                  <Switch checked={company.yardAlerts!==false} disabled={isSaving} onCheckedChange={checked=>void updateCompany({yardAlerts:checked})} />
                </div>
                <form className="flex items-end gap-2" onSubmit={async e=>{e.preventDefault();const v=Number(new FormData(e.currentTarget).get("capacity"));if(v>0&&Number.isInteger(v))await updateCompany({yardCapacity:v});}}><div className="flex-1"><Label htmlFor="yardCapacity">Capacidade do pátio</Label><Input id="yardCapacity" name="capacity" type="number" min="1" defaultValue={company.yardCapacity||10} required/></div><Button size="sm" disabled={isSaving}>Salvar</Button></form>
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
