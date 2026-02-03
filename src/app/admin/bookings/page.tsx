"use client";

import { useTranslation } from "@/hooks/use-translation";
import { BookingsTable } from "./components/bookings-table";

export default function AdminBookingsPage() {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{t('admin.bookings.title')}</h1>
            </div>
            <BookingsTable />
        </div>
    )
}
