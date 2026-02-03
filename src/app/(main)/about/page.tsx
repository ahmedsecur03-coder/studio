"use client";

import { useTranslation } from "@/hooks/use-translation";
import { Card, CardContent } from "@/components/ui/card";
import { Mic } from "lucide-react";

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="container py-12 md:py-16">
      <Card className="mx-auto max-w-3xl">
        <CardContent className="p-8 md:p-12">
           <div className="text-center mb-8">
             <Mic className="mx-auto h-20 w-20 text-primary" />
             <h1 className="mt-4 font-headline text-4xl font-bold text-primary md:text-5xl">
              {t('about.title')}
            </h1>
           </div>
          <div className="space-y-6 text-muted-foreground text-start">
            <p>{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
            <p>{t('about.p3')}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
