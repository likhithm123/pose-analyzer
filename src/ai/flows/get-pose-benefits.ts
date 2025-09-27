'use server';

/**
 * @fileOverview Provides benefits and calorie information for a given yoga pose.
 *
 * - getPoseBenefits - A function that returns benefits and calories burned for a yoga pose.
 * - GetPoseBenefitsInput - The input type for the getPoseBenefits function.
 * - GetPoseBenefitsOutput - The return type for the getPoseBenefits function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetPoseBenefitsInputSchema = z.object({
  poseName: z.string().describe('The name of the yoga pose.'),
});
export type GetPoseBenefitsInput = z.infer<typeof GetPoseBenefitsInputSchema>;

const GetPoseBenefitsOutputSchema = z.object({
  benefits: z
    .string()
    .describe('The key benefits of performing the yoga pose. Format as a paragraph.'),
  caloriesBurnt: z
    .string()
    .describe(
      'An estimated range of calories burnt per 30 minutes of performing the pose for an average person. Should be a string like "50-100 calories".'
    ),
});
export type GetPoseBenefitsOutput = z.infer<
  typeof GetPoseBenefitsOutputSchema
>;

export async function getPoseBenefits(
  input: GetPoseBenefitsInput
): Promise<GetPoseBenefitsOutput> {
  return getPoseBenefitsFlow(input);
}

const textPrompt = ai.definePrompt({
  name: 'getPoseBenefitsTextPrompt',
  input: {schema: GetPoseBenefitsInputSchema},
  output: {schema: GetPoseBenefitsOutputSchema},
  prompt: `You are a yoga and fitness expert. For the given yoga pose, provide its main benefits and an estimated range of calories a 150-pound person might burn by holding the pose for 30 minutes.

Pose: {{{poseName}}}
`,
});

const getPoseBenefitsFlow = ai.defineFlow(
  {
    name: 'getPoseBenefitsFlow',
    inputSchema: GetPoseBenefitsInputSchema,
    outputSchema: GetPoseBenefitsOutputSchema,
  },
  async input => {
    const {output} = await textPrompt(input);
    
    if (!output) {
      throw new Error('Failed to get text benefits for the pose.');
    }

    return output;
  }
);
