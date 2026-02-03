"use client"

import { useTranslation } from "@/hooks/use-translation";

export default function AdminDashboardPage() {
    const { t } = useTranslation();
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('admin.dashboard.title')}</h1>
            <p className="mt-4 text-muted-foreground">{t('admin.dashboard.welcome')}</p>
        </div>
    )
}