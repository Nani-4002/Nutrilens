'use server';

/**
 * @fileOverview Food image analysis flow that identifies food items and estimates their calorie counts.
 *
 * - analyzeFoodImage - Analyzes an image of food and returns a list of identified food items with their estimated calorie counts.
 * - AnalyzeFoodImageInput - The input type for the analyzeFoodImage function.
 * - AnalyzeFoodImageOutput - The return type for the analyzeFoodImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeFoodImageInputSchema = z.object({
  foodImageDataUri: z
    .string()
    .describe(
      'An image of food, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type AnalyzeFoodImageInput = z.infer<typeof AnalyzeFoodImageInputSchema>;

const AnalyzeFoodImageOutputSchema = z.array(
  z.object({
    name: z.string().describe('The name of the food item.'),
    calories: z.number().describe('The estimated calorie count of the food item.'),
  })
);
export type AnalyzeFoodImageOutput = z.infer<typeof AnalyzeFoodImageOutputSchema>;

export async function analyzeFoodImage(input: AnalyzeFoodImageInput): Promise<AnalyzeFoodImageOutput> {
  return analyzeFoodImageFlow(input);
}

const analyzeFoodImagePrompt = ai.definePrompt({
  name: 'analyzeFoodImagePrompt',
  input: {schema: AnalyzeFoodImageInputSchema},
  output: {schema: AnalyzeFoodImageOutputSchema},
  prompt: `You are an expert nutritionist. Analyze the image of the food and identify the food items present. For each food item, estimate its calorie count. Return a list of food items with their names and estimated calorie counts in JSON format.
  Image: {{media url=foodImageDataUri}}`,
});

const analyzeFoodImageFlow = ai.defineFlow(
  {
    name: 'analyzeFoodImageFlow',
    inputSchema: AnalyzeFoodImageInputSchema,
    outputSchema: AnalyzeFoodImageOutputSchema,
  },
  async input => {
    const {output} = await analyzeFoodImagePrompt(input);
    return output!;
  }
);
