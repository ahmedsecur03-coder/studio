"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { audioWorks } from "@/lib/data";
import { PortfolioCard } from "@/components/portfolio-card";

export default function HomePage() {
  const { t } = useTranslation();
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');
  const featuredWorks = audioWorks.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[400px] w-full">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            data-ai-hint={heroImage.imageHint}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-transparent" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
          <div className="container">
            <h1 className="font-headline text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
              {t('home.hero.title')}
            </h1>
            <h2 className="mt-4 text-xl font-medium text-foreground md:text-2xl">
              {t('home.hero.subtitle')}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              {t('home.hero.description')}
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/portfolio">{t('home.hero.cta')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Works */}
      <section className="py-16 sm:py-24">
        <div className="container">
          <h2 className="mb-10 text-center font-headline text-3xl font-bold md:text-4xl">
            {t('home.featured.title')}
          </h2>
          <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3">
            {featuredWorks.map((work) => (
              <PortfolioCard key={work.id} work={work} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
