import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background text-foreground">
        <AdminSidebar />
        <SidebarInset>
            <div className="p-4 sm:p-6 lg:p-8">
              {children}
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
