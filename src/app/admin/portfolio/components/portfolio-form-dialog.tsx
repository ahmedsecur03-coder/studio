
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useTranslation } from "@/hooks/use-translation";
import { useToast } from "@/hooks/use-toast";
import type { AudioWork, Category } from "@/lib/types";
import { useFirestore, useStorage, useMemoFirebase } from "@/firebase/provider";
import { collection, doc } from "firebase/firestore";
import { addDocumentNonBlocking, setDocumentNonBlocking, WithId, useCollection } from "@/firebase";
import { Loader2 } from "lucide-react";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";


const formSchema = z.object({
  title_en: z.string().min(1, "Title is required"),
  title_ar: z.string().min(1, "Title is required"),
  description_en: z.string().min(1, "Description is required"),
  description_ar: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  language: z.enum(['Arabic', 'English', 'Both']),
  style: z.string().min(1, "Style is required"),
  audioFile: z.any().optional(),
  originalScript_en: z.string().optional(),
  originalScript_ar: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface PortfolioFormDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  work?: WithId<AudioWork> | null;
  onFinished?: () => void;
}

const generateWaveform = () => Array.from({ length: 100 }, () => Math.random());
const languages = ['Arabic', 'English', 'Both'];

export function PortfolioFormDialog({ isOpen, setIsOpen, work, onFinished }: PortfolioFormDialogProps) {
  const { t, lang } = useTranslation();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const firestore = useFirestore();
  const storage = useStorage();

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: categories } = useCollection<Category>(categoriesQuery);


  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title_en: '',
      title_ar: '',
      description_en: '',
      description_ar: '',
      category: '',
      language: 'Arabic',
      style: '',
      originalScript_en: '',
      originalScript_ar: '',
    }
  });
  
  useEffect(() => {
    if (work) {
      form.reset({
        title_en: work.title.en,
        title_ar: work.title.ar,
        description_en: work.description.en,
        description_ar: work.description.ar,
        category: work.category,
        language: work.language,
        style: work.style,
        originalScript_en: work.originalScript?.en ?? '',
        originalScript_ar: work.originalScript?.ar ?? '',
      });
    } else {
      form.reset({
        title_en: '',
        title_ar: '',
        description_en: '',
        description_ar: '',
        category: categories?.[0]?.id || '',
        language: 'Arabic',
        style: '',
        originalScript_en: '',
        originalScript_ar: '',
      });
    }
  }, [work, form, isOpen, categories]);


  const onSubmit = async (values: FormValues) => {
    if (!firestore || !storage) return;
    setIsSaving(true);
    
    let audioSrc = work?.audioSrc || "";
    const audioFile = values.audioFile?.[0];

    try {
      if (!work && !audioFile) {
        toast({ variant: "destructive", title: "Error", description: "An audio file is required for new entries." });
        setIsSaving(false);
        return;
      }
      
      if (audioFile) {
        const fileRef = storageRef(storage, `audio_files/${Date.now()}_${audioFile.name}`);
        await uploadBytes(fileRef, audioFile);
        audioSrc = await getDownloadURL(fileRef);
      }
      
      const data: Omit<AudioWork, "id"> = {
        title: {
          en: values.title_en,
          ar: values.title_ar,
        },
        description: {
          en: values.description_en,
          ar: values.description_ar,
        },
        category: values.category,
        language: values.language,
        style: values.style,
        audioSrc: audioSrc,
        waveform: work?.waveform || generateWaveform(),
        originalScript: {
          en: values.originalScript_en || '',
          ar: values.originalScript_ar || ''
        }
      };

      if (!values.originalScript_en && !values.originalScript_ar) {
        delete data.originalScript;
      }

      if (work) {
        // Update existing document
        const docRef = doc(firestore, 'audio_files', work.id);
        setDocumentNonBlocking(docRef, data, { merge: true });
        toast({ title: "Success", description: "Work updated successfully." });
      } else {
        // Add new document
        const collectionRef = collection(firestore, 'audio_files');
        addDocumentNonBlocking(collectionRef, data);
        toast({ title: "Success", description: "New work added." });
      }
      setIsOpen(false);
      onFinished?.();
    } catch (error) {
      console.error("Error saving document: ", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to save work." });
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
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {work ? t('admin.portfolio.form.edit_title') : t('admin.portfolio.form.add_title')}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="title_en"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.portfolio.form.title_en')}</Label>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title_ar"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.portfolio.form.title_ar')}</Label>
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
                    <Label>{t('admin.portfolio.form.description_en')}</Label>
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
                    <Label>{t('admin.portfolio.form.description_ar')}</Label>
                    <FormControl>
                      <Textarea dir="rtl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
             <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
               <FormField
                control={form.control}
                name="originalScript_en"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.portfolio.form.original_script_en')}</Label>
                    <FormControl>
                      <Textarea rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="originalScript_ar"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.portfolio.form.original_script_ar')}</Label>
                    <FormControl>
                      <Textarea rows={5} dir="rtl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                   <FormItem>
                    <Label>{t('admin.portfolio.form.category')}</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map(cat => (
                          <SelectItem key={cat.id} value={cat.id!}>
                            {cat.name[lang]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                   <FormItem>
                    <Label>{t('admin.portfolio.form.language')}</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                       <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a language" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {languages.map(lang => (
                          <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="style"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.portfolio.form.style')}</Label>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="audioFile"
              render={({ field }) => (
                <FormItem>
                  <Label>{t('admin.portfolio.form.audio_file')}</Label>
                   <FormControl>
                    <Input type="file" accept="audio/*" onChange={(e) => field.onChange(e.target.files)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
