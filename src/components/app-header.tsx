"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar";
import { BrainCircuit } from "lucide-react";

export function AppHeader() {
  const { isMobile } = useSidebar();

  return (
    <header className="flex h-16 items-center gap-4 border-b bg-background/95 px-4 md:px-6 sticky top-0 z-30">
        <SidebarTrigger className="md:hidden"/>
        {isMobile && (
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">Pranalyze</span>
          </div>
        )}
      <div className="flex-1" />
    </header>
  );
}
