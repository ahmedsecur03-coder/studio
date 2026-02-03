"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ListMusic, BrainCircuit, Tags, ShoppingBag } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import Logo from '@/components/logo';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

export function AdminSidebar() {
  const pathname = usePathname();
  const { t, lang } = useTranslation();

  const menuItems = [
    {
      href: '/admin',
      label: t('admin.sidebar.dashboard'),
      icon: <LayoutDashboard />,
    },
    {
      href: '/admin/portfolio',
      label: t('admin.sidebar.portfolio'),
      icon: <ListMusic />,
    },
     {
      href: '/admin/categories',
      label: t('admin.sidebar.categories'),
      icon: <Tags />,
    },
    {
      href: '/admin/bookings',
      label: t('admin.sidebar.bookings'),
      icon: <ShoppingBag />,
    },
    {
      href: '/admin/ai-script-generator',
      label: t('admin.sidebar.ai_generator'),
      icon: <BrainCircuit />,
    },
  ];

  return (
    <Sidebar collapsible="icon" side={lang === 'ar' ? 'right' : 'left'}>
      <SidebarHeader>
        <Link href="/">
          <Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} className="w-full">
                <SidebarMenuButton
                  isActive={pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))}
                  tooltip={{
                    children: item.label,
                    className: "dark:bg-sidebar-accent"
                  }}
                  className={cn(
                    "dark:data-[active=true]:bg-sidebar-accent dark:hover:bg-sidebar-accent"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
