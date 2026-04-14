
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Phone, Upload, ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const handleNext = () => {
    if (step < 2) setStep(step + 1);
    else router.push('/dashboard');
  };

  const handleFinish = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 font-body">
      <Card className="w-full max-w-xl bg-card border-border shadow-2xl">
        <CardHeader className="space-y-2 border-b border-border/50 pb-6">
          <div className="flex items-center gap-2 mb-2">
             <div className="w-8 h-2 rounded-full bg-primary"></div>
             <div className={`w-8 h-2 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`}></div>
          </div>
          <CardTitle className="font-headline text-2xl font-bold">Setup da Empresa</CardTitle>
          <CardDescription>Configure os dados básicos da sua estética para começar.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="companyName">Nome da Estética</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="companyName" placeholder="Ex: Brilho Elite Detailing" className="pl-10 h-12" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone / WhatsApp</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="phone" placeholder="(11) 99999-9999" className="pl-10 h-12" />
                </div>
              </div>
              <Button onClick={handleNext} className="w-full h-12 text-lg font-bold group">
                Próximo Passo
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          ) : (
            <div className="space-y-6 text-center">
              <div className="space-y-2 text-left">
                <div className="flex justify-between items-center">
                  <Label>Logo da Empresa <span className="text-muted-foreground font-normal">(Opcional)</span></Label>
                  <Button variant="link" onClick={handleFinish} className="text-primary p-0 h-auto">Pular este passo</Button>
                </div>
                <div className="border-2 border-dashed border-border rounded-2xl p-12 flex flex-col items-center justify-center bg-secondary/30 cursor-pointer hover:bg-secondary/50 transition-colors">
                  <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                  <p className="font-medium">Clique para fazer upload ou arraste</p>
                  <p className="text-xs text-muted-foreground mt-2">PNG ou JPG (Sugerido: 512x512px)</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Button variant="ghost" onClick={() => setStep(1)} className="flex-1 h-12">Voltar</Button>
                <Button onClick={handleFinish} className="flex-[2] h-12 text-lg font-bold">Finalizar Setup</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
