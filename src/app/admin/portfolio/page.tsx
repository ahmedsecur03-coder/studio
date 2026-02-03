"use client";

import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { PortfolioTable } from "./components/portfolio-table";

export default function AdminPortfolioPage() {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">{t('admin.portfolio.title')}</h1>
                <Button onClick={() => alert("Add New Audio dialog would open here.")}>
                    <PlusCircle className="me-2 h-4 w-4" />
                    {t('admin.portfolio.add_new')}
                </Button>
            </div>
            <PortfolioTable />
        </div>
    )
}
