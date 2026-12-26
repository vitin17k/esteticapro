"use client";
import React from 'react';
import {useRouter} from 'next/navigation';
import {Building2,ArrowRight,ShieldCheck} from 'lucide-react';
import {AppLayout} from '@/components/layout/app-layout';
import {useData} from '@/context/data-context';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Card,CardContent,CardHeader,CardTitle,CardDescription} from '@/components/ui/card';
import {Label} from '@/components/ui/label';

export default function OnboardingPage(){
  const {company,updateCompany,isSaving,isLoaded}=useData();
  const router=useRouter();
  async function save(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();const data=new FormData(e.currentTarget);
    const name=String(data.get('name')||'').trim(),phone=String(data.get('phone')||'').trim();
    if(name&&await updateCompany({name,phone}))router.push('/dashboard');
  }
  return <AppLayout><div className="max-w-xl mx-auto"><Card className="glass-card"><CardHeader><div className="bg-primary/10 p-3 rounded-xl w-fit"><Building2 className="text-primary h-7 w-7"/></div><CardTitle className="font-headline text-3xl">Configure sua estética</CardTitle><CardDescription>Dados básicos da empresa. Você poderá editar nos ajustes a qualquer momento.</CardDescription></CardHeader><CardContent><form key={company.name+'|'+company.phone} onSubmit={save} className="space-y-4"><div className="space-y-2"><Label htmlFor="name">Nome da estética</Label><Input id="name" name="name" defaultValue={company.name} required className="h-12"/></div><div className="space-y-2"><Label htmlFor="phone">Telefone / WhatsApp</Label><Input id="phone" name="phone" type="tel" defaultValue={company.phone} className="h-12"/></div><Button className="w-full h-12" disabled={!isLoaded||isSaving}>Salvar e continuar<ArrowRight className="ml-2 h-4 w-4"/></Button><p className="text-xs text-muted-foreground flex gap-2"><ShieldCheck className="h-4 w-4"/> As configurações são salvas com seus registros.</p></form></CardContent></Card></div></AppLayout>;
}
