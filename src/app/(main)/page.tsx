"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { PortfolioCard } from "@/components/portfolio-card";
import { useCollection, WithId, useUser } from "@/firebase";
import { AudioWork, Category } from "@/lib/types";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";

export default function HomePage() {
  const { t, lang } = useTranslation();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      if (user.email === 'admin@gmail.com') {
        router.replace('/admin');
      } else {
        router.replace('/my-requests');
      }
    }
  }, [user, isUserLoading, router]);

  const audioWorksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'audio_files');
  }, [firestore]);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);

  const { data: audioWorks, isLoading: isLoadingWorks } = useCollection<AudioWork>(audioWorksQuery);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const isLoading = isLoadingWorks || isLoadingCategories;

  const featuredWorks = audioWorks?.slice(0, 3) || [];

  if (isUserLoading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="w-full py-16 text-center sm:py-24">
        <div className="container">
          <h1 className="font-headline text-5xl font-extrabold tracking-tight text-primary md:text-7xl">
            {t('home.hero.title')}
          </h1>
          <h2 className="mt-4 text-2xl font-medium text-foreground md:text-3xl">
            {t('home.hero.subtitle')}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            {t('home.hero.description')}
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/portfolio">{t('home.hero.cta')}</Link>
          </Button>
        </div>
      </section>

      {/* Featured Works */}
      <section className="py-16 sm:py-24">
        <div className="container">
          <h2 className="mb-10 text-center font-headline text-3xl font-bold md:text-4xl">
            {t('home.featured.title')}
          </h2>
          {isLoading ? (
             <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3">
                <div className="h-64 w-full animate-pulse rounded-lg bg-muted-foreground/20"></div>
                <div className="h-64 w-full animate-pulse rounded-lg bg-muted-foreground/20"></div>
                <div className="h-64 w-full animate-pulse rounded-lg bg-muted-foreground/20"></div>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3">
              {featuredWorks.map((work) => {
                const category = categories?.find(c => c.id === work.category);
                return (
                  <PortfolioCard key={work.id} work={work as WithId<AudioWork>} categoryName={category?.name[lang]} user={user} />
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
