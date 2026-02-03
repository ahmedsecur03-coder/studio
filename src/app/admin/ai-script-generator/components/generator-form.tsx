"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "@/hooks/use-translation";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Loader2, Copy } from "lucide-react";
import { generateScriptsAction } from "@/app/actions/generate-scripts.action";

const formSchema = z.object({
  audioFile: z.any().refine(file => file?.length > 0, "Audio file is required."),
  originalScript: z.string().min(10, "Script must be at least 10 characters."),
  numAlternatives: z.coerce.number().int().min(1).max(5),
});

type FormValues = z.infer<typeof formSchema>;

export function GeneratorForm() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedScripts, setGeneratedScripts] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      originalScript: "",
      numAlternatives: 3,
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setGeneratedScripts([]);

    const file = data.audioFile[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = async () => {
      const audioTrackDataUri = reader.result as string;
      
      const formData = new FormData();
      formData.append("audioTrackDataUri", audioTrackDataUri);
      formData.append("originalScript", data.originalScript);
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
      setIsLoading(false);
    };

    reader.onerror = () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to read the audio file.",
      });
      setIsLoading(false);
    };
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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

              <FormField
                control={form.control}
                name="originalScript"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t('admin.ai.form.script_label')}</Label>
                    <FormControl>
                      <Textarea rows={8} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                {t('admin.ai.form.generate_button')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && (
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
                <CardContent className="p-4 relative">
                  <Button variant="ghost" size="icon" className="absolute top-2 end-2" onClick={() => copyToClipboard(script)}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">{t('admin.ai.copy_button')}</span>
                  </Button>
                  <p className="text-muted-foreground whitespace-pre-wrap">{script}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
