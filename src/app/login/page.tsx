
"use client"

import React from 'react';
import { useRouter } from 'next/navigation';
import { Car, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth check
    const isFirstTime = true; // For demo purposes
    if (isFirstTime) {
      router.push('/onboarding');
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full"></div>

      <Card className="w-full max-w-md bg-card/80 backdrop-blur-xl border-border shadow-2xl relative z-10">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto bg-primary p-3 rounded-2xl w-fit shadow-lg shadow-primary/20">
            <Car className="text-white h-8 w-8" />
          </div>
          <CardTitle className="font-headline text-3xl font-bold tracking-tight">Estetica<span className="text-primary">Pro</span></CardTitle>
          <CardDescription className="text-muted-foreground font-medium">Acesse sua central de comando automotivo</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="email" placeholder="seu@email.com" className="pl-10" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" className="pl-10" required />
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 rounded-xl text-lg">
              Entrar
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Não tem conta? <span className="text-primary cursor-pointer hover:underline">Fale conosco</span>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
