import type { CSSProperties, ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteHeader } from "@/components/site-header";

// 이전 디자인(사이드바 틀)을 쓰는 페이지 묶음: /profile, /fundamentals
export default function LegacyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background font-sans">
      <TooltipProvider>
        <SidebarProvider style={{ "--sidebar-width": "18rem" } as CSSProperties}>
          <AppSidebar />
          <SidebarInset>
            <SiteHeader />
            <div className="flex flex-1 flex-col p-6 pb-24 lg:pb-6">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </div>
  );
}
