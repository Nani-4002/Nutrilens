'use server';
/**
 * @fileOverview An AI agent that extracts ingredients from an image of a dish.
 *
 * - extractIngredients - A function that handles the extraction of ingredients from an image.
 * - ExtractIngredientsInput - The input type for the extractIngredients function.
 * - ExtractIngredientsOutput - The return type for the extractIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractIngredientsInputSchema = z.object({
  foodImageUri: z
    .string()
    .describe(
      "A photo of a dish, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractIngredientsInput = z.infer<typeof ExtractIngredientsInputSchema>;

const ExtractIngredientsOutputSchema = z.object({
  ingredients: z
    .array(z.string())
    .describe('A list of the ingredients identified in the food image.'),
});
export type ExtractIngredientsOutput = z.infer<typeof ExtractIngredientsOutputSchema>;

export async function extractIngredients(input: ExtractIngredientsInput): Promise<ExtractIngredientsOutput> {
  return extractIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractIngredientsPrompt',
  input: {schema: ExtractIngredientsInputSchema},
  output: {schema: ExtractIngredientsOutputSchema},
  prompt: `You are an expert food critic and nutritionist. Your task is to identify the ingredients present in a dish based on an image.

  Analyze the image and provide a list of the ingredients you can identify.

  Image: {{media url=foodImageUri}}
  Ingredients:`,
});

const extractIngredientsFlow = ai.defineFlow(
  {
    name: 'extractIngredientsFlow',
    inputSchema: ExtractIngredientsInputSchema,
    outputSchema: ExtractIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
