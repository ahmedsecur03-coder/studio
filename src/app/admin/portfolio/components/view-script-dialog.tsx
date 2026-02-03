
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useTranslation } from "@/hooks/use-translation";

interface AiGeneratedScript {
    scriptText: string;
    creationDate: string;
}

interface ViewScriptDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  scriptId: string | null;
}

export function ViewScriptDialog({ isOpen, setIsOpen, scriptId }: ViewScriptDialogProps) {
    const firestore = useFirestore();
    const { t } = useTranslation();

    const scriptDocRef = useMemoFirebase(() => {
        if (!firestore || !scriptId) return null;
        return doc(firestore, 'ai_generated_scripts', scriptId);
    }, [firestore, scriptId]);

    const { data: script, isLoading } = useDoc<AiGeneratedScript>(scriptDocRef);

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{t('admin.portfolio.view_script_title')}</DialogTitle>
                </DialogHeader>
                <div className="mt-4 max-h-[60vh] overflow-y-auto rounded-md border bg-muted/50 p-4">
                    {isLoading ? (
                        <div className="flex items-center justify-center p-8">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                            {script?.scriptText || "Script not found."}
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
