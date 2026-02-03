"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import type { AudioWork, Category } from "@/lib/types";
import { PortfolioCard } from "@/components/portfolio-card";
import { Button } from "@/components/ui/button";
import { useCollection, WithId, useUser } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";


export default function PortfolioPage() {
  const { t, lang } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const firestore = useFirestore();
  const { user } = useUser();

  const audioWorksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const baseQuery = collection(firestore, 'audio_files');
    if (activeFilter === 'All') {
      return baseQuery;
    }
    return query(baseQuery, where('category', '==', activeFilter));
  }, [firestore, activeFilter]);
  
  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);

  const { data: filteredWorks, isLoading: isLoadingWorks } = useCollection<AudioWork>(audioWorksQuery);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const isLoading = isLoadingWorks || isLoadingCategories;

  return (
    <div className="container py-12 md:py-16">
      <h1 className="mb-4 text-center font-headline text-4xl font-bold md:text-5xl">
        {t('portfolio.title')}
      </h1>
      
      <div className="my-8 flex flex-wrap items-center justify-center gap-2">
        <Button
            variant={activeFilter === 'All' ? "default" : "outline"}
            onClick={() => setActiveFilter('All')}
            className="rounded-full"
          >
            {t('portfolio.filter.all')}
        </Button>
        {categories?.map(category => (
          <Button
            key={category.id}
            variant={activeFilter === category.id ? "default" : "outline"}
            onClick={() => setActiveFilter(category.id!)}
            className="rounded-full"
          >
            {category.name[lang]}
          </Button>
        ))}
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
             <div key={i} className="h-64 w-full animate-pulse rounded-lg bg-muted-foreground/20"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filteredWorks?.map(work => {
             const category = categories?.find(c => c.id === work.category);
             return (
                <PortfolioCard key={work.id} work={work as WithId<AudioWork>} categoryName={category?.name[lang]} user={user} />
             )
          })}
        </div>
      )}
    </div>
  );
}
