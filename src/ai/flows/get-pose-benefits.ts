'use server';

/**
 * @fileOverview Provides benefits, calorie information, and a generated image for a given yoga pose.
 *
 * - getPoseBenefits - A function that returns benefits, calories burned, and an image for a yoga pose.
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
  poseImageUrl: z
    .string()
    .describe('A data URI of the generated image of the yoga pose.'),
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
  output: {schema: GetPoseBenefitsOutputSchema.pick({ benefits: true, caloriesBurnt: true })},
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
    // Run text and image generation in parallel
    const [textResult, imageResult] = await Promise.all([
        textPrompt(input),
        ai.generate({
            model: 'googleai/imagen-4.0-fast-generate-001',
            prompt: `A clear, high-quality, full-body photograph of a person demonstrating the yoga pose: ${input.poseName}. The person should be in a minimalist, brightly lit studio with a neutral background. The image should be realistic and anatomically correct.`,
        }),
    ]);
    
    if (!textResult.output) {
      throw new Error('Failed to get text benefits for the pose.');
    }

    if (!imageResult.media.url) {
        throw new Error('Failed to generate an image for the pose.');
    }

    return {
      ...textResult.output,
      poseImageUrl: imageResult.media.url,
    };
  }
);
