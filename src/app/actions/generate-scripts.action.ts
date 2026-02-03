"use server";

import { generateVoiceoverScripts as generateVoiceoverScriptsFlow } from "@/ai/flows/generate-voiceover-scripts";
import { z } from "zod";

const inputSchema = z.object({
  audioTrackDataUri: z.string(),
  originalScript: z.string(),
  scriptLang: z.string(),
  numAlternatives: z.number().int().min(1).max(5),
});

export async function generateScriptsAction(formData: FormData) {
  try {
    const data = {
      audioTrackDataUri: formData.get("audioTrackDataUri") as string,
      originalScript: formData.get("originalScript") as string,
      scriptLang: formData.get("scriptLang") as string,
      numAlternatives: parseInt(formData.get("numAlternatives") as string, 10),
    };

    const validatedData = inputSchema.safeParse(data);

    if (!validatedData.success) {
      return { success: false, error: "Invalid input." };
    }

    const result = await generateVoiceoverScriptsFlow(validatedData.data);
    
    return { success: true, scripts: result.alternativeScripts };
  } catch (error) {
    console.error("Error generating scripts:", error);
    return { success: false, error: "Failed to generate scripts." };
  }
}
