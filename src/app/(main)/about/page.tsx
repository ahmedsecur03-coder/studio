"use client";

import Image from "next/image";
import { useTranslation } from "@/hooks/use-translation";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  const { t } = useTranslation();
  const artistImage = PlaceHolderImages.find((img) => img.id === 'about-artist');

  return (
    <div className="container py-12 md:py-16">
      <Card className="overflow-hidden">
        <div className="grid md:grid-cols-5">
          <div className="md:col-span-3">
            <CardContent className="p-8 md:p-12">
              <h1 className="mb-6 font-headline text-4xl font-bold text-primary md:text-5xl">
                {t('about.title')}
              </h1>
              <div className="space-y-6 text-muted-foreground">
                <p>{t('about.p1')}</p>
                <p>{t('about.p2')}</p>
                <p>{t('about.p3')}</p>
              </div>
            </CardContent>
          </div>
          <div className="relative order-first h-64 min-h-[300px] w-full md:order-last md:col-span-2 md:h-full">
            {artistImage && (
              <Image
                src={artistImage.imageUrl}
                alt={artistImage.description}
                data-ai-hint={artistImage.imageHint}
                fill
                className="object-cover"
              />
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
