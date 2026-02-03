"use client"

import { useTranslation } from "@/hooks/use-translation";
import { GeneratorForm } from "./components/generator-form";

export default function AIScriptGeneratorPage() {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{t('admin.ai.title')}</h1>
                <p className="mt-2 text-muted-foreground">{t('admin.ai.description')}</p>
            </div>
            <GeneratorForm />
        </div>
    )
}
