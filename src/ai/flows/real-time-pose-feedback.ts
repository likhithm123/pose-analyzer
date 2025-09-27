// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview Provides real-time feedback on yoga poses using the device's camera. Suggests corrections to improve alignment and form.
 *
 * - realTimePoseFeedback - A function that handles the real-time pose feedback process.
 * - RealTimePoseFeedbackInput - The input type for the realTimePoseFeedback function.
 * - RealTimePoseFeedbackOutput - The return type for the realTimePoseFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RealTimePoseFeedbackInputSchema = z.object({
  cameraDataUri: z
    .string()
    .describe(
      "A data URI of the user's camera feed, that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RealTimePoseFeedbackInput = z.infer<typeof RealTimePoseFeedbackInputSchema>;

const RealTimePoseFeedbackOutputSchema = z.object({
  poseName: z.string().describe('The name of the detected yoga pose. If no pose is detected, this will be "No pose detected."'),
  feedback: z.string().describe('Real-time feedback on the user\'s yoga pose, including suggestions for improvement.'),
  alignmentScore: z.number().describe('A score from 0 to 100 indicating how well-aligned the pose is. 100 is perfect alignment. If no pose is detected, this should be 0.'),
});
export type RealTimePoseFeedbackOutput = z.infer<typeof RealTimePoseFeedbackOutputSchema>;

export async function realTimePoseFeedback(input: RealTimePoseFeedbackInput): Promise<RealTimePoseFeedbackOutput> {
  return realTimePoseFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realTimePoseFeedbackPrompt',
  input: {schema: RealTimePoseFeedbackInputSchema},
  output: {schema: RealTimePoseFeedbackOutputSchema},
  prompt: `You are a certified yoga instructor. First, identify the yoga pose from the user's camera feed. Then, provide real-time feedback to the user based on their camera feed.

Analyze the user's pose and provide specific, actionable advice to improve their alignment and form. Be concise and encouraging.

Based on your analysis, provide an alignmentScore from 0 to 100, where 100 is perfect alignment.

If you cannot identify a yoga pose, set the poseName to "No pose detected", the feedback to "Point the camera at yourself doing a yoga pose to get feedback.", and the alignmentScore to 0.

  Camera Feed: {{media url=cameraDataUri}}`,
});

const realTimePoseFeedbackFlow = ai.defineFlow(
  {
    name: 'realTimePoseFeedbackFlow',
    inputSchema: RealTimePoseFeedbackInputSchema,
    outputSchema: RealTimePoseFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
