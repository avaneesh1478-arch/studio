'use server';
/**
 * @fileOverview Provides a Genkit flow for refining text content.
 *
 * - refineContent - A function that refines selected text using AI.
 * - ContentRefinerToolInput - The input type for the refineContent function.
 * - ContentRefinerToolOutput - The return type for the refineContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContentRefinerToolInputSchema = z.object({
  selectedText: z.string().describe('The text selected by the user for refinement.'),
});
export type ContentRefinerToolInput = z.infer<typeof ContentRefinerToolInputSchema>;

const ContentRefinerToolOutputSchema = z.object({
  refinedText: z.string().describe('The AI-suggested revised version of the input text, improving clarity and flow.'),
  suggestions: z.array(z.string()).describe('A list of specific stylistic suggestions for the text.'),
  rephrasingOptions: z.array(z.string()).describe('A list of alternative rephrasing options for the text.'),
});
export type ContentRefinerToolOutput = z.infer<typeof ContentRefinerToolOutputSchema>;

export async function refineContent(input: ContentRefinerToolInput): Promise<ContentRefinerToolOutput> {
  return contentRefinerFlow(input);
}

const contentRefinerPrompt = ai.definePrompt({
  name: 'contentRefinerPrompt',
  input: {schema: ContentRefinerToolInputSchema},
  output: {schema: ContentRefinerToolOutputSchema},
  prompt: `You are an expert content refiner and editor. Your goal is to improve the clarity, flow, and style of the provided text.

Analyze the following 'selectedText':
{{{selectedText}}}

Based on your analysis, provide:
1.  A 'refinedText' which is a revised version of the input text, optimized for clarity and flow.
2.  A list of 'suggestions' for stylistic improvements. These should be actionable advice, like "Consider using stronger verbs in this sentence." or "Break down long sentences for better readability."
3.  A list of 'rephrasingOptions' which are alternative ways to phrase the text or specific sentences within it to enhance impact or vary expression.

Ensure the output is in JSON format matching the ContentRefinerToolOutputSchema.`,
});

const contentRefinerFlow = ai.defineFlow(
  {
    name: 'contentRefinerFlow',
    inputSchema: ContentRefinerToolInputSchema,
    outputSchema: ContentRefinerToolOutputSchema,
  },
  async input => {
    const {output} = await contentRefinerPrompt(input);
    return output!;
  }
);
