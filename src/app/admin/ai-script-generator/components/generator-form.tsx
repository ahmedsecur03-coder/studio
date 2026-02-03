"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "@/hooks/use-translation";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useStorage, useMemoFirebase } from "@/firebase/provider";
import { addDocumentNonBlocking, useCollection } from "@/firebase";
import { collection } from "firebase/firestore";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import type { AudioWork, Category } from "@/lib/types";


import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Loader2, Copy } from "lucide-react";
import { generateScriptsAction } from "@/app/actions/generate-scripts.action";

const languages = ['Arabic', 'English', 'Both'];

const formSchema = z.object({
  title_en: z.string().min(1, "Title is required"),
  title_ar: z.string().min(1, "Title is required"),
  description_en: z.string().min(1, "Description is required"),
  description_ar: z.string().min(1, "Description is required"),
  audioFile: z.any().refine(file => file?.length > 0, "Audio file is required."),
  originalScript_en: z.string().optional(),
  originalScript_ar: z.string().optional(),
  numAlternatives: z.coerce.number().int().min(1).max(5),
  category: z.string().min(1, "Category is required"),
  language: z.enum(['Arabic', 'English', 'Both']),
  style: z.string().min(1, "Style is required"),
}).refine(data => data.originalScript_en || data.originalScript_ar, {
  message: "At least one original script (English or Arabic) is required.",
  path: ["originalScript_en"], // Show error on the first script field
});

type FormValues = z.infer<typeof formSchema>;

const generateWaveform = () => Array.from({ length: 100 }, () => Math.random());

export function GeneratorForm() {
  const { t, lang } = useTranslation();
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = useStorage();

  const [isGenerating, setIsGenerating] = useState(false);
  const [creatingIndex, setCreatingIndex] = useState<number | null>(null);
  const [generatedScripts, setGeneratedScripts] = useState<string[]>([]);
  
  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);
  const { data: categories } = useCollection<Category>(categoriesQuery);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title_en: "",
      title_ar: "",
      description_en: "",
      description_ar: "",
      originalScript_en: "",
      originalScript_ar: "",
      numAlternatives: 3,
      category: "",
      language: "English",
      style: "",
    },
  });

  const onGenerateSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsGenerating(true);
    setGeneratedScripts([]);

    const file = data.audioFile[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = async () => {
      const audioTrackDataUri = reader.result as string;

      const originalScript = data.originalScript_en || data.originalScript_ar!;
      const scriptLang = data.originalScript_en ? 'en' : 'ar';
      
      const formData = new FormData();
      formData.append("audioTrackDataUri", audioTrackDataUri);
      formData.append("originalScript", originalScript);
      formData.append("scriptLang", scriptLang);
      formData.append("numAlternatives", data.numAlternatives.toString());

      const result = await generateScriptsAction(formData);

      if (result.success && result.scripts) {
        setGeneratedScripts(result.scripts);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.error || "An unknown error occurred.",
        });
      }
      setIsGenerating(false);
    };

    reader.onerror = () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to read the audio file.",
      });
      setIsGenerating(false);
    };
  };

  const handleCreateWork = async (script: string, index: number) => {
    if (!firestore || !storage) {
        toast({ variant: "destructive", title: "Error", description: "Database connection not found." });
        return;
    }
    const audioFile = form.getValues("audioFile")?.[0];
    if (!audioFile) {
        toast({ variant: "destructive", title: "Error", description: "Audio file not found." });
        return;
    }

    setCreatingIndex(index);

    try {
        // 1. Create the AI script document
        const scriptsCollectionRef = collection(firestore, 'ai_generated_scripts');
        const scriptData = {
            scriptText: script,
            creationDate: new Date().toISOString(),
        };
        const newScriptDocRef = await addDocumentNonBlocking(scriptsCollectionRef, scriptData);

        if (!newScriptDocRef) {
            throw new Error("Failed to create AI script document.");
        }

        // 2. Upload audio file
        const fileRef = storageRef(storage, `audio_files/${Date.now()}_${audioFile.name}`);
        await uploadBytes(fileRef, audioFile);
        const audioSrc = await getDownloadURL(fileRef);

        // 3. Create the audio work document
        const data: Omit<AudioWork, "id"> = {
            title: {
                en: form.getValues("title_en"),
                ar: form.getValues("title_ar"),
            },
            description: {
                en: form.getValues("description_en"),
                ar: form.getValues("description_ar"),
            },
            category: form.getValues("category"),
            language: form.getValues("language"),
            style: form.getValues("style"),
            audioSrc: audioSrc,
            waveform: generateWaveform(),
            originalScript: {
                en: form.getValues("originalScript_en") || '',
                ar: form.getValues("originalScript_ar") || '',
            },
            aiGeneratedScriptId: newScriptDocRef.id,
        };

        const audioFilesCollectionRef = collection(firestore, 'audio_files');
        addDocumentNonBlocking(audioFilesCollectionRef, data);
        
        toast({ title: "Success", description: t('admin.ai.work_created_success') });

    } catch (error) {
        console.error("Error creating work: ", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to create work." });
    } finally {
        setCreatingIndex(null);
    }
};

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Script copied to clipboard.",
    });
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onGenerateSubmit)} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="title_en"
                  render={({ field }) => (
                    <FormItem>
                      <Label>{t('admin.ai.form.title_en_label')}</Label>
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
                      <Label>{t('admin.ai.form.title_ar_label')}</Label>
                      <FormControl>
                        <Input dir="rtl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

               <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="description_en"
                  render={({ field }) => (
                    <FormItem>
                      <Label>{t('admin.ai.form.description_en_label')}</Label>
                      <FormControl>
                        <Textarea rows={3} {...field} />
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
                      <Label>{t('admin.ai.form.description_ar_label')}</Label>
                      <FormControl>
                        <Textarea rows={3} dir="rtl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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

              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="audioFile"
                  render={({ field }) => (
                    <FormItem>
                      <Label>{t('admin.ai.form.audio_label')}</Label>
                      <FormControl>
                        <Input
                          type="file"
                          accept="audio/mp3, audio/wav"
                          placeholder={t('admin.ai.form.audio_placeholder')}
                          onChange={(e) => field.onChange(e.target.files)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="numAlternatives"
                  render={({ field }) => (
                    <FormItem>
                      <Label>{t('admin.ai.form.alternatives_label')}</Label>
                      <FormControl>
                        <Input type="number" min="1" max="5" {...field} />
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="originalScript_en"
                  render={({ field }) => (
                    <FormItem>
                      <Label>{t('admin.ai.form.script_en_label')}</Label>
                      <FormControl>
                        <Textarea rows={8} {...field} />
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
                      <Label>{t('admin.ai.form.script_ar_label')}</Label>
                      <FormControl>
                        <Textarea rows={8} dir="rtl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={isGenerating || creatingIndex !== null}>
                {isGenerating && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                {t('admin.ai.form.generate_button')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isGenerating && (
        <div className="text-center text-muted-foreground">
          <Loader2 className="mx-auto h-8 w-8 animate-spin" />
          <p className="mt-2">{t('admin.ai.generating')}</p>
        </div>
      )}

      {generatedScripts.length > 0 && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">{t('admin.ai.results_title')}</h2>
          <div className="space-y-4">
            {generatedScripts.map((script, index) => (
              <Card key={index}>
                <CardContent className="relative p-4">
                  <div className="absolute top-2 end-2 flex gap-1">
                     <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyToClipboard(script)}>
                        <Copy className="h-4 w-4" />
                        <span className="sr-only">{t('admin.ai.copy_button')}</span>
                    </Button>
                    <Button 
                        size="sm"
                        onClick={() => handleCreateWork(script, index)} 
                        disabled={isGenerating || creatingIndex !== null || !form.formState.isValid}
                    >
                      {creatingIndex === index && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                      {creatingIndex === index ? t('admin.ai.creating_work') : t('admin.ai.create_work_button')}
                    </Button>
                  </div>
                  <p className="whitespace-pre-wrap pe-40 text-muted-foreground">{script}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
