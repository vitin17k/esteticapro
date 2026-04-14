
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Phone, Upload, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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
    <div className="min-h-screen flex items-center justify-center bg-background p-4 font-body relative">
       {/* Decorative backgrounds */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-primary/5 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-accent/5 blur-[120px] rounded-full"></div>

      <Card className="w-full max-w-xl bg-card/80 backdrop-blur-xl border-border shadow-2xl overflow-hidden">
        <div className="h-1 w-full flex">
          <div className={cn("h-full bg-primary transition-all duration-500", step >= 1 ? "w-1/2" : "w-0")}></div>
          <div className={cn("h-full bg-primary transition-all duration-500 delay-100", step >= 2 ? "w-1/2" : "w-0")}></div>
        </div>
        
        <CardHeader className="space-y-2 pb-8">
          <CardTitle className="font-headline text-3xl font-bold tracking-tight">
            Configuração <span className="text-primary">Inicial</span>
          </CardTitle>
          <CardDescription className="text-base">Vamos deixar sua estética profissional em poucos minutos.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === 1 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Nome da Estética</Label>
                <div className="relative group">
                  <Building2 className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input id="companyName" placeholder="Ex: Brilho Elite Detailing" className="pl-10 h-12 bg-secondary/50 border-border focus:border-primary rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Telefone / WhatsApp</Label>
                <div className="relative group">
                  <Phone className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input id="phone" placeholder="(11) 99999-9999" className="pl-10 h-12 bg-secondary/50 border-border focus:border-primary rounded-xl" />
                </div>
              </div>
              <Button onClick={handleNext} className="w-full h-14 text-lg font-bold group rounded-2xl shadow-lg shadow-primary/20">
                Continuar
                <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 text-center">
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Identidade Visual</Label>
                    <p className="text-sm text-muted-foreground">Adicione sua logo para personalizar as mensagens.</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase font-bold border-muted text-muted-foreground">Opcional</Badge>
                </div>
                
                <div className="group relative border-2 border-dashed border-border rounded-3xl p-10 flex flex-col items-center justify-center bg-secondary/20 hover:bg-secondary/40 hover:border-primary/50 transition-all cursor-pointer">
                  <div className="bg-primary/10 p-4 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <p className="font-bold text-lg">Escolher arquivo</p>
                  <p className="text-xs text-muted-foreground mt-2">Arraste sua logo aqui ou clique para buscar</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-3">
                <Button onClick={handleFinish} className="w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20">
                  <Check className="mr-2 h-6 w-6" />
                  Finalizar Configuração
                </Button>
                <div className="flex flex-col gap-2">
                  <Button variant="outline" onClick={handleFinish} className="w-full h-12 font-bold rounded-xl">
                    Pular esta etapa (Logo opcional)
                  </Button>
                  <Button variant="ghost" onClick={() => setStep(1)} className="text-muted-foreground hover:text-foreground">
                    Voltar para o passo anterior
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-center border-t border-border/50 py-6 bg-secondary/10">
          <p className="text-xs text-muted-foreground">Você pode alterar essas configurações a qualquer momento no perfil.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
