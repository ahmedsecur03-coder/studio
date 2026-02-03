'use server';

/**
 * @fileOverview An AI agent that generates alternative voice-over scripts based on an uploaded audio track.
 *
 * - generateVoiceoverScripts - A function that handles the generation of alternative voice-over scripts.
 * - GenerateVoiceoverScriptsInput - The input type for the generateVoiceoverScripts function.
 * - GenerateVoiceoverScriptsOutput - The return type for the generateVoiceoverScripts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVoiceoverScriptsInputSchema = z.object({
  audioTrackDataUri: z
    .string()
    .describe(
      "The audio track to generate alternative scripts for, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  originalScript: z.string().describe('The original voice-over script.'),
  scriptLang: z.string().describe('The language of the original script (e.g., "en" or "ar").'),
  numAlternatives: z
    .number()
    .int()
    .min(1)
    .max(5)
    .default(3)
    .describe('The number of alternative scripts to generate.'),
});
export type GenerateVoiceoverScriptsInput = z.infer<typeof GenerateVoiceoverScriptsInputSchema>;

const GenerateVoiceoverScriptsOutputSchema = z.object({
  alternativeScripts: z
    .array(z.string())
    .describe('An array of alternative voice-over scripts.'),
});
export type GenerateVoiceoverScriptsOutput = z.infer<typeof GenerateVoiceoverScriptsOutputSchema>;

export async function generateVoiceoverScripts(
  input: GenerateVoiceoverScriptsInput
): Promise<GenerateVoiceoverScriptsOutput> {
  return generateVoiceoverScriptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVoiceoverScriptsPrompt',
  input: {schema: GenerateVoiceoverScriptsInputSchema},
  output: {schema: GenerateVoiceoverScriptsOutputSchema},
  prompt: `You are a professional voice-over script writer. Given an original voice-over script and an audio track, generate {{numAlternatives}} alternative scripts that are suitable for the audio.

The alternative scripts must be in the same language as the original script, which is {{scriptLang}}.
The scripts should be similar in tone and style to the original, fit the timing of the audio, and offer creative variations on the core message.

Original Script:
{{{originalScript}}}

Audio Track:
{{media url=audioTrackDataUri}}

Respond ONLY with a valid JSON object with a single key "alternativeScripts" which is an array of strings. Do not include any other text, explanation, or markdown formatting.
`,
});

const generateVoiceoverScriptsFlow = ai.defineFlow(
  {
    name: 'generateVoiceoverScriptsFlow',
    inputSchema: GenerateVoiceoverScriptsInputSchema,
    outputSchema: GenerateVoiceoverScriptsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
