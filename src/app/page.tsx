
"use client"

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Car, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  ArrowRight,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import placeholderData from '@/app/lib/placeholder-images.json';

export default function LandingPage() {
  const images = placeholderData.placeholderImages;
  const heroCar = images.find(i => i.id === 'hero-car');
  const dashboardPreview = images.find(i => i.id === 'dashboard-mockup');

  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      {/* Header */}
      <header className="container mx-auto px-6 py-6 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-50 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
            <Car className="text-white h-6 w-6" />
          </div>
          <span className="font-headline font-bold text-2xl tracking-tighter">
            Estetica<span className="text-primary">Pro</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-primary transition-colors">Recursos</a>
            <a href="#about" className="hover:text-primary transition-colors">Sobre</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Preços</a>
          </nav>
          <Link href="/login">
            <Button className="rounded-xl px-6 font-bold shadow-lg shadow-primary/20">Acessar Sistema</Button>
          </Link>
        </div>
        <Link href="/login" className="md:hidden">
           <Button size="sm" className="rounded-xl px-4">Entrar</Button>
        </Link>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-20 pb-32 text-center relative overflow-hidden">
        {/* Gradients decorativos */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full -z-10 opacity-50"></div>
        
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border text-xs font-bold uppercase tracking-wider text-primary">
            <Star className="h-3 w-3 fill-primary" />
            O Sistema #1 para Detailers Profissionais
          </div>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
            Acelere sua Estética Automotiva com <span className="text-primary italic">Inteligência.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Gestão de fluxo de pátio, controle de funcionários, checklist de avarias e avisos automáticos via WhatsApp. Tudo em um só lugar.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <Link href="/login">
              <Button size="lg" className="h-14 px-10 text-lg font-bold rounded-2xl group w-full sm:w-auto">
                Começar Agora Grátis
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="h-14 px-10 text-lg font-bold rounded-2xl w-full sm:w-auto">
              Ver Demonstração
            </Button>
          </div>
        </div>

        {/* Optimized Hero Image */}
        <div className="mt-20 rounded-3xl border border-border bg-card/50 backdrop-blur-sm p-4 shadow-2xl relative max-w-5xl mx-auto aspect-video flex items-center justify-center overflow-hidden">
           {heroCar && (
             <Image 
                src={heroCar.imageUrl} 
                alt={heroCar.description} 
                fill 
                className="object-cover opacity-40 mix-blend-overlay"
                data-ai-hint={heroCar.imageHint}
                priority
             />
           )}
           <div className="absolute inset-0 bg-gradient-to-tr from-background via-transparent to-transparent"></div>
           <Car className="h-48 w-48 text-primary relative z-10 opacity-80" />
           <p className="absolute bottom-10 font-headline font-bold text-muted-foreground relative z-10">Interface Dashboard Pro</p>
        </div>
      </section>

      {/* Features with Optimized Images */}
      <section id="features" className="container mx-auto px-6 py-32 space-y-20">
        <div className="text-center space-y-4">
          <h2 className="font-headline text-4xl font-bold">Tudo que seu pátio precisa.</h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">Pare de usar papel e planilhas confusas. Profissionalize sua operação hoje mesmo.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: 'Gestão de Kanban',
              desc: 'Controle o status de cada carro: Na fila, em lavagem, pronto ou entregue.',
              icon: ShieldCheck,
              color: 'text-primary'
            },
            {
              title: 'Notificações IA',
              desc: 'Gere mensagens personalizadas via WhatsApp com IA quando o carro estiver pronto.',
              icon: Clock,
              color: 'text-accent'
            },
            {
              title: 'Checklist Visual',
              desc: 'Registre avarias no ato da entrada para evitar problemas e garantir transparência.',
              icon: Car,
              color: 'text-orange-400'
            }
          ].map((f, i) => (
            <Card key={i} className="bg-card/50 border-border hover:border-primary/50 transition-all group overflow-hidden">
              <CardContent className="p-8 space-y-4">
                <div className={`p-3 rounded-2xl bg-secondary w-fit ${f.color} group-hover:scale-110 transition-transform`}>
                  <f.icon className="h-8 w-8" />
                </div>
                <h3 className="font-headline text-xl font-bold">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* System Preview Section */}
        <div className="mt-20 flex flex-col lg:flex-row items-center gap-12 bg-secondary/10 rounded-[40px] p-8 lg:p-16 border border-border">
          <div className="flex-1 space-y-6">
            <h3 className="text-3xl font-headline font-bold">Interface Moderna e Intuitiva</h3>
            <p className="text-muted-foreground text-lg">Desenhada para a velocidade do dia a dia. Acesse do celular ou tablet diretamente do pátio.</p>
            <ul className="space-y-3">
              {[ 'Modo Escuro nativo', 'Gráficos de faturamento', 'Controle de presença' ].map(item => (
                <li key={item} className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-5 w-5 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 relative aspect-square lg:aspect-video w-full rounded-2xl overflow-hidden border border-border shadow-xl">
            {dashboardPreview && (
              <Image 
                src={dashboardPreview.imageUrl} 
                alt={dashboardPreview.description}
                fill
                className="object-cover"
                data-ai-hint={dashboardPreview.imageHint}
              />
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <Car className="text-primary h-6 w-6" />
              <span className="font-headline font-bold text-xl">EsteticaPro</span>
            </div>
            <p className="text-sm text-muted-foreground">© 2024 EsteticaPro. Todos os direitos reservados.</p>
            <div className="flex gap-6">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Termos</a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacidade</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
