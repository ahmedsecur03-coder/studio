"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { CategoriesTable } from "./components/categories-table";
import { CategoryFormDialog } from "./components/category-form-dialog";


export default function AdminCategoriesPage() {
    const { t } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">{t('admin.categories.title')}</h1>
                <Button onClick={() => setDialogOpen(true)}>
                    <PlusCircle className="me-2 h-4 w-4" />
                    {t('admin.categories.add_new')}
                </Button>
            </div>
            <CategoriesTable />
            <CategoryFormDialog isOpen={dialogOpen} setIsOpen={setDialogOpen} />
        </div>
    )
}
