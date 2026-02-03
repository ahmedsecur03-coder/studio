"use client";

import { useTranslation } from "@/hooks/use-translation";
import { useUser, useCollection } from "@/firebase";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { collection, query, where, orderBy } from "firebase/firestore";
import { Booking } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function MyRequestsPage() {
    const { t, lang } = useTranslation();
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.replace('/login');
        }
    }, [user, isUserLoading, router]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(
            collection(firestore, 'bookings'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );
    }, [firestore, user]);

    const { data: bookings, isLoading } = useCollection<Booking>(bookingsQuery);

    const getStatusVariant = (status: Booking['status']) => {
        switch (status) {
            case 'Completed':
                return 'default';
            case 'Cancelled':
                return 'destructive';
            default:
                return 'secondary';
        }
    }

    if (isUserLoading || !user) {
        return (
            <div className="flex h-[calc(100vh-145px)] w-full items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="container py-12 md:py-16">
            <h1 className="mb-8 text-center font-headline text-4xl font-bold md:text-5xl">
                {t('my_requests.title')}
            </h1>
            {isLoading && (
                <div className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                </div>
            )}
            {!isLoading && bookings?.length === 0 && (
                 <p className="text-center text-muted-foreground">{t('my_requests.no_requests')}</p>
            )}
            <div className="mx-auto max-w-4xl space-y-6">
                {bookings?.map(booking => (
                    <Card key={booking.id}>
                        <CardHeader>
                             <div className="flex items-start justify-between gap-4">
                                <CardTitle>{booking.audioWorkTitle[lang]}</CardTitle>
                                <Badge variant={getStatusVariant(booking.status)}>{booking.status}</Badge>
                            </div>
                            <CardDescription>
                                {new Date(booking.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </CardDescription>
                        </CardHeader>
                    </Card>
                ))}
            </div>
        </div>
    );
}
