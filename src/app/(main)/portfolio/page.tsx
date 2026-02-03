"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import type { AudioCategory, AudioWork } from "@/lib/types";
import { PortfolioCard } from "@/components/portfolio-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCollection, WithId } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";


const categories: (AudioCategory | 'All')[] = ['All', 'Commercial', 'Documentary', 'Storytelling', 'Religious', 'Khaleeji', 'Corporate'];

export default function PortfolioPage() {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<AudioCategory | 'All'>('All');
  const firestore = useFirestore();

  const audioWorksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const baseQuery = collection(firestore, 'audio_files');
    if (activeFilter === 'All') {
      return baseQuery;
    }
    return query(baseQuery, where('category', '==', activeFilter));
  }, [firestore, activeFilter]);
  
  const { data: filteredWorks, isLoading } = useCollection<AudioWork>(audioWorksQuery);


  const getFilterLabel = (category: AudioCategory | 'All') => {
    if (category === 'All') return t('portfolio.filter.all');
    return t(`portfolio.filter.${category.toLowerCase()}` as any);
  }

  return (
    <div className="container py-12 md:py-16">
      <h1 className="mb-4 text-center font-headline text-4xl font-bold md:text-5xl">
        {t('portfolio.title')}
      </h1>
      
      <div className="my-8 flex flex-wrap items-center justify-center gap-2">
        {categories.map(category => (
          <Button
            key={category}
            variant={activeFilter === category ? "default" : "outline"}
            onClick={() => setActiveFilter(category)}
            className="rounded-full"
          >
            {getFilterLabel(category)}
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
          {filteredWorks?.map(work => (
            <PortfolioCard key={work.id} work={work as WithId<AudioWork>} />
          ))}
        </div>
      )}
    </div>
  );
}
