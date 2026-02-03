
"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, LogOut } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';

import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import Logo from '@/components/logo';
import { LangSwitcher } from '@/components/lang-switcher';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import React, { useState, useEffect } from 'react';

export function Header() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [isSheetOpen, setSheetOpen] = React.useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
    router.push('/');
  };

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/portfolio', label: t('nav.portfolio') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ];

  const isAdmin = !isUserLoading && user && user.email === 'admin@gmail.com';
  const isRegularUser = !isUserLoading && user && user.email !== 'admin@gmail.com';
  
  const closeSheet = () => setSheetOpen(false);

  const renderNavLinks = (isMobile = false) =>
    navLinks.map((link) => (
      <Link
        key={link.href}
        href={link.href}
        onClick={isMobile ? closeSheet : undefined}
        className={cn(
          "transition-colors hover:text-primary",
          pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href)) ? "text-primary font-semibold" : "text-muted-foreground",
          isMobile && "py-2 text-lg"
        )}
      >
        {link.label}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between">
        <Link href="/">
          <Logo />
        </Link>
        
        {isClient ? (
          <>
            <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
              {renderNavLinks()}
              {isAdmin && <Link href="/admin" className="text-muted-foreground transition-colors hover:text-primary">{t('nav.admin')}</Link>}
              {isRegularUser && <Link href="/my-requests" className="text-muted-foreground transition-colors hover:text-primary">{t('nav.my_requests')}</Link>}
            </nav>
            <div className="flex items-center gap-2">
              <LangSwitcher />
              
              {isUserLoading ? (
                 <div className="h-8 w-16 animate-pulse rounded-md bg-muted-foreground/20" />
              ) : user ? (
                <Button variant="ghost" size="icon" onClick={handleLogout} aria-label={t('nav.logout')}>
                  <LogOut className="h-[1.2rem] w-[1.2rem]" />
                </Button>
              ) : (
                 <div className="hidden md:block">
                    {!pathname.startsWith('/login') && <Button asChild variant="outline" size="sm"><Link href="/login">{t('nav.login')}</Link></Button>}
                 </div>
              )}

                <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden">
                      <Menu />
                      <span className="sr-only">Toggle Menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent>
                    <div className="mt-8 flex flex-col items-center space-y-6">
                      {renderNavLinks(true)}
                       {isAdmin && <Link href="/admin" onClick={closeSheet} className="py-2 text-lg text-muted-foreground">{t('nav.admin')}</Link>}
                       {isRegularUser && <Link href="/my-requests" onClick={closeSheet} className="py-2 text-lg text-muted-foreground">{t('nav.my_requests')}</Link>}
                      <div className="pt-4">
                        {!isUserLoading && (
                          <>
                            {user ? (
                              <Button onClick={() => { handleLogout(); closeSheet(); }} variant="outline" size="lg">{t('nav.logout')}</Button>
                            ) : (
                              !pathname.startsWith('/login') && <Button asChild variant="outline" size="lg"><Link href="/login" onClick={closeSheet}>{t('nav.login')}</Link></Button>
                            )}
                          </>
                        )}
                       </div>
                    </div>
                  </SheetContent>
                </Sheet>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-4">
             <div className="hidden h-6 w-96 animate-pulse rounded-md bg-muted/20 md:block" />
             <div className="h-10 w-10 animate-pulse rounded-md bg-muted/20" />
             <div className="h-10 w-10 animate-pulse rounded-md bg-muted/20 md:hidden" />
          </div>
        )}
      </div>
    </header>
  );
}
