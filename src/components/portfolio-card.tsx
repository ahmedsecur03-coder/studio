"use client";

import { useTranslation } from "@/hooks/use-translation";
import type { AudioWork } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AudioPlayer } from "@/components/audio-player";

interface PortfolioCardProps {
  work: AudioWork;
}

export function PortfolioCard({ work }: PortfolioCardProps) {
  const { lang, t } = useTranslation();

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
           <CardTitle className="text-xl">{work.title[lang]}</CardTitle>
           <Badge variant="secondary">{t(`portfolio.filter.${work.category.toLowerCase()}` as any)}</Badge>
        </div>
        <CardDescription className="pt-2">{work.description[lang]}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-end">
        <AudioPlayer src={work.audioSrc} waveform={work.waveform} />
      </CardContent>
    </Card>
  );
}
