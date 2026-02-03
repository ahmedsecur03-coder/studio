"use client";

import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { lang } = useTranslation();

  return (
    <SidebarProvider>
      <div className={cn(
          "flex min-h-screen bg-background text-foreground",
          lang === 'ar' && 'flex-row-reverse'
        )}>
        <AdminSidebar />
        <SidebarInset>
            <div className="p-4 sm:p-6 lg:p-8 h-full">
              {children}
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
