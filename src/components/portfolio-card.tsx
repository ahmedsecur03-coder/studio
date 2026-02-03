"use client";

import { useTranslation } from "@/hooks/use-translation";
import type { AudioWork, Booking } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AudioPlayer } from "@/components/audio-player";
import { WithId, addDocumentNonBlocking } from "@/firebase";
import { User } from "firebase/auth";
import { Button } from "./ui/button";
import { useFirestore } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { collection } from "firebase/firestore";

interface PortfolioCardProps {
  work: WithId<AudioWork>;
  categoryName?: string;
  user?: User | null;
}

export function PortfolioCard({ work, categoryName, user }: PortfolioCardProps) {
  const { lang, t } = useTranslation();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleRequestQuote = () => {
    if (!user || !firestore) return;

    const bookingData: Omit<Booking, 'id'> = {
      userId: user.uid,
      userEmail: user.email || 'N/A',
      audioWorkId: work.id,
      audioWorkTitle: work.title,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const bookingsCollectionRef = collection(firestore, 'bookings');
    addDocumentNonBlocking(bookingsCollectionRef, bookingData);
    toast({
      title: t('portfolio.quote_requested_title'),
      description: t('portfolio.quote_requested_desc'),
    });
  };

  const isUserLoggedIn = user && user.email !== 'admin@gmail.com';

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
           <CardTitle className="text-xl">{work.title[lang]}</CardTitle>
           <Badge variant="secondary">{categoryName || work.category}</Badge>
        </div>
        <CardDescription className="pt-2">{work.description[lang]}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-end gap-4">
        <AudioPlayer src={work.audioSrc} waveform={work.waveform} />
         {isUserLoggedIn && (
          <Button onClick={handleRequestQuote} className="w-full">
            {t('portfolio.request_quote')}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
