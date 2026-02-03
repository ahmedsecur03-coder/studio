"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { audioWorks } from "@/lib/data";
import type { AudioCategory } from "@/lib/types";
import { PortfolioCard } from "@/components/portfolio-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const categories: (AudioCategory | 'All')[] = ['All', 'Commercial', 'Documentary', 'Storytelling', 'Religious', 'Khaleeji', 'Corporate'];

export default function PortfolioPage() {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<AudioCategory | 'All'>('All');

  const filteredWorks = activeFilter === 'All'
    ? audioWorks
    : audioWorks.filter(work => work.category === activeFilter);
  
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
      
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
        {filteredWorks.map(work => (
          <PortfolioCard key={work.id} work={work} />
        ))}
      </div>
    </div>
  );
}
