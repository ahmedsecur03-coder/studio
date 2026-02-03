
"use client";

import { useTranslation } from "@/hooks/use-translation";
import Logo from "@/components/logo";

export function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="container flex flex-col items-center justify-center gap-4 py-8 md:flex-row md:justify-between">
        <Logo className="h-auto" />
        <p className="text-center text-sm leading-loose text-muted-foreground md:text-start">
          © {currentYear} Cobra Audio. {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
