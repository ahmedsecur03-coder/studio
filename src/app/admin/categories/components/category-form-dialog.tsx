
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage, FormDescription } from "@/components/ui/form";
import { useTranslation } from "@/hooks/use-translation";
import { useToast } from "@/hooks/use-toast";
import type { Category } from "@/lib/types";
import { useFirestore } from "@/firebase/provider";
import { doc } from "firebase/firestore";
import { setDocumentNonBlocking, WithId } from "@/firebase";
import { Loader2 } from "lucide-react";


const formSchema = z.object({
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  name_en: z.string().min(1, "Name is required"),
  name_ar: z.string().min(1, "Name is required"),
  description_en: z.string().min(1, "Description is required"),
  description_ar: z.string().min(1, "Description is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface CategoryFormDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  category?: WithId<Category> | null;
  onFinished?: () => void;
}

const slugify = (text: string) =>
  text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');


export function CategoryFormDialog({ isOpen, setIsOpen, category, onFinished }: CategoryFormDialogProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const firestore = useFirestore();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        slug: '',
        name_en: '',
        name_ar: '',
        description_en: '',
        description_ar: '',
    }
  });

  const nameEnValue = form.watch("name_en");

  useEffect(() => {
    if (!category) { // Only auto-slugify for new categories
        const slug = slugify(nameEnValue);
        form.setValue("slug", slug);
    }
  }, [nameEnValue, form, category]);
  
  useEffect(() => {
    if (category) {
      form.reset({
        slug: category.id,
        name_en: category.name.en,
        name_ar: category.name.ar,
        description_en: category.description.en,
        description_ar: category.description.ar,
      });
    } else {
      form.reset({
        slug: '',
        name_en: '',
        name_ar: '',
        description_en: '',
        description_ar: '',
      });
    }
  }, [category, form, isOpen]);


  const onSubmit = async (values: FormValues) => {
    if (!firestore) return;
    setIsSaving(true);
    
    try {
      const data: Omit<Category, "id"> = {
        name: {
          en: values.name_en,
          ar: values.name_ar,
        },
        description: {
          en: values.description_en,
          ar: values.description_ar,
        },
      };

      const docRef = doc(firestore, 'categories', values.slug);
      setDocumentNonBlocking(docRef, data, { merge: category ? true: false });
      toast({ title: "Success", description: `Category ${category ? 'updated' : 'created'} successfully.` });
      
      setIsOpen(false);
      onFinished?.();
    } catch (error) {
      console.error("Error saving category: ", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to save category." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if(!isSaving) {
            setIsOpen(open)
            if(!open) onFinished?.();
        }
    }}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {category ? t('admin.categories.form.edit_title') : t('admin.categories.form.add_title')}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.categories.form.slug')}</Label>
                    <FormControl>
                      <Input {...field} disabled={!!category} />
                    </FormControl>
                    <FormDescription>{t('admin.categories.form.slug_desc')}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name_en"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.categories.form.name_en')}</Label>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name_ar"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.categories.form.name_ar')}</Label>
                    <FormControl>
                      <Input dir="rtl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
               <FormField
                control={form.control}
                name="description_en"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.categories.form.description_en')}</Label>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description_ar"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.categories.form.description_ar')}</Label>
                    <FormControl>
                      <Textarea dir="rtl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                {isSaving ? t('admin.portfolio.form.saving') : t('admin.portfolio.form.save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
