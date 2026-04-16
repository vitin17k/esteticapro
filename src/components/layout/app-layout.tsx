
"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Kanban, 
  Users, 
  Settings, 
  LogOut,
  Car,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Novo Serviço', href: '/vehicles/new', icon: PlusCircle },
  { label: 'Fluxo', href: '/flow', icon: Kanban },
  { label: 'Equipe', href: '/employees', icon: Users },
  { label: 'Ajustes', href: '/settings', icon: Settings },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-[#020617] text-foreground font-body overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col border-r border-white/5 bg-[#030712] relative z-20">
        <div className="p-8 flex items-center gap-3 mb-8">
          <div className="bg-primary p-2.5 rounded-2xl shadow-lg shadow-primary/20">
            <Car className="text-white h-6 w-6" />
          </div>
          <span className="font-headline font-bold text-2xl tracking-tighter">Estetica<span className="text-primary italic">Pro</span></span>
        </div>
        
        <nav className="flex-1 px-6 space-y-3">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href}>
              <span className={cn(
                "group flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300",
                pathname === item.href 
                  ? "bg-primary text-white shadow-xl shadow-primary/20" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-white"
              )}>
                <div className="flex items-center gap-4">
                  <item.icon className="h-5 w-5" />
                  <span className="font-bold text-sm tracking-tight">{item.label}</span>
                </div>
                {pathname === item.href && <ChevronRight className="h-4 w-4" />}
              </span>
            </Link>
          ))}
        </nav>

        <div className="p-8">
          <Link href="/login">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-xl h-12">
              <LogOut className="mr-3 h-5 w-5" />
              Sair
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>

        <header className="md:hidden flex items-center justify-between p-6 glass-card sticky top-0 z-50 rounded-none border-x-0 border-t-0">
          <div className="flex items-center gap-2">
             <div className="bg-primary p-2 rounded-xl">
                <Car className="text-white h-5 w-5" />
              </div>
            <span className="font-headline font-bold text-xl">EsteticaPro</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-hide">
          {children}
        </main>

        {/* Mobile Nav */}
        <nav className="md:hidden flex items-center justify-around p-3 glass-card sticky bottom-0 z-50 rounded-none border-x-0 border-b-0">
          {NAV_ITEMS.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1.5 p-3 group">
              <item.icon className={cn("h-6 w-6 transition-transform group-active:scale-90", pathname === item.href ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-[9px] font-black uppercase tracking-widest", pathname === item.href ? "text-primary" : "text-muted-foreground")}>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
