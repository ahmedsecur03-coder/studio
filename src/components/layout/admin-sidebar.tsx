"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ListMusic, BrainCircuit, Tags, ShoppingBag, Home, FolderKanban, Info, Mail, LogOut, LogIn } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import Logo from '@/components/logo';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { LangSwitcher } from '../lang-switcher';

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang } = useTranslation();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  
  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
    router.push('/');
  };

  const isAdmin = !isUserLoading && user && user.email === 'admin@gmail.com';
  const isRegularUser = !isUserLoading && user && user.email !== 'admin@gmail.com';

  const publicNav = [
    { href: '/', label: t('nav.home'), icon: <Home /> },
    { href: '/portfolio', label: t('nav.portfolio'), icon: <ListMusic /> },
    { href: '/about', label: t('nav.about'), icon: <Info /> },
    { href: '/contact', label: t('nav.contact'), icon: <Mail /> },
  ];

  const userNav = [
     { href: '/my-requests', label: t('nav.my_requests'), icon: <FolderKanban /> }
  ];

  const adminNav = [
    { href: '/admin', label: t('admin.sidebar.dashboard'), icon: <LayoutDashboard /> },
    { href: '/admin/portfolio', label: t('admin.sidebar.portfolio'), icon: <ListMusic /> },
    { href: '/admin/categories', label: t('admin.sidebar.categories'), icon: <Tags /> },
    { href: '/admin/bookings', label: t('admin.sidebar.bookings'), icon: <ShoppingBag /> },
    { href: '/admin/ai-script-generator', label: t('admin.sidebar.ai_generator'), icon: <BrainCircuit /> },
  ];
  
  const renderMenuItems = (items: typeof publicNav) => items.map((item) => (
    <SidebarMenuItem key={item.href}>
      <Link href={item.href} className="w-full">
        <SidebarMenuButton
          isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
          tooltip={{ children: item.label, className: "dark:bg-sidebar-accent" }}
          className="dark:data-[active=true]:bg-sidebar-accent dark:hover:bg-sidebar-accent"
        >
          {item.icon}
          <span>{item.label}</span>
        </SidebarMenuButton>
      </Link>
    </SidebarMenuItem>
  ));


  return (
    <Sidebar collapsible="icon" side={lang === 'ar' ? 'right' : 'left'}>
      <SidebarHeader>
        <Link href="/">
          <Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {isAdmin ? (
            renderMenuItems(adminNav)
          ) : (
            <>
              {renderMenuItems(publicNav)}
              {isRegularUser && (
                <>
                  <SidebarSeparator />
                  {renderMenuItems(userNav)}
                </>
              )}
            </>
          )}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="mt-auto gap-2">
          <LangSwitcher/>
          <SidebarMenu>
              { isUserLoading ? null : user ? (
                 <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout} tooltip={{ children: t('nav.logout'), className: "dark:bg-sidebar-accent" }}>
                        <LogOut/>
                        <span>{t('nav.logout')}</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
              ) : (
                 <SidebarMenuItem>
                    <Link href="/login" className="w-full">
                        <SidebarMenuButton tooltip={{ children: t('nav.login'), className: "dark:bg-sidebar-accent" }} isActive={pathname.startsWith('/login')}>
                            <LogIn/>
                            <span>{t('nav.login')}</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
              )}
          </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
