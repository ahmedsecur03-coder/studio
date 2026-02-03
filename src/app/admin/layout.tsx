"use client";

import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { lang } = useTranslation();

  useEffect(() => {
    if (!isUserLoading) {
      if (!user || user.email !== 'admin@gmail.com') {
        router.replace('/login');
      }
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user || user.email !== 'admin@gmail.com') {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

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
