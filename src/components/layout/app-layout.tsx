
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
  Car
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Novo Serviço', href: '/vehicles/new', icon: PlusCircle },
  { label: 'Fluxo de Trabalho', href: '/flow', icon: Kanban },
  { label: 'Funcionários', href: '/employees', icon: Users },
  { label: 'Configurações', href: '/settings', icon: Settings },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background text-foreground font-body">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="p-6 flex items-center gap-2 mb-4">
          <div className="bg-primary p-2 rounded-lg">
            <Car className="text-white h-6 w-6" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight">Estetica<span className="text-primary">Pro</span></span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href}>
              <span className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                pathname === item.href 
                  ? "bg-primary text-primary-foreground font-medium" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}>
                <item.icon className="h-5 w-5" />
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="p-4 mt-auto">
          <Link href="/login">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive">
              <LogOut className="mr-2 h-5 w-5" />
              Sair
            </Button>
          </Link>
        </div>
      </aside>

      {/* Mobile Header / Nav */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-50">
          <div className="flex items-center gap-2">
             <div className="bg-primary p-1.5 rounded-lg">
                <Car className="text-white h-5 w-5" />
              </div>
            <span className="font-headline font-bold text-lg">EsteticaPro</span>
          </div>
          <div className="flex gap-2">
             {/* Simple mobile menu would go here or just icons */}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden flex items-center justify-around p-2 border-t border-border bg-card sticky bottom-0 z-50">
          {NAV_ITEMS.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 p-2">
              <item.icon className={cn("h-6 w-6", pathname === item.href ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-[10px]", pathname === item.href ? "text-primary font-bold" : "text-muted-foreground")}>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
