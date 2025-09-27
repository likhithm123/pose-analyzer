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
  currentPose: z.string().optional().describe('The name of the yoga pose the user is attempting.'),
});
export type RealTimePoseFeedbackInput = z.infer<typeof RealTimePoseFeedbackInputSchema>;

const RealTimePoseFeedbackOutputSchema = z.object({
  feedback: z.string().describe('Real-time feedback on the user\'s yoga pose, including suggestions for improvement.'),
});
export type RealTimePoseFeedbackOutput = z.infer<typeof RealTimePoseFeedbackOutputSchema>;

export async function realTimePoseFeedback(input: RealTimePoseFeedbackInput): Promise<RealTimePoseFeedbackOutput> {
  return realTimePoseFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realTimePoseFeedbackPrompt',
  input: {schema: RealTimePoseFeedbackInputSchema},
  output: {schema: RealTimePoseFeedbackOutputSchema},
  prompt: `You are a certified yoga instructor providing real-time feedback to users based on their camera feed.

  Analyze the user's pose and provide specific, actionable advice to improve their alignment and form. Be concise and encouraging.

  Current Pose: {{currentPose}}
  Camera Feed: {{media url=cameraDataUri}}
  \n  Feedback:`, // Ensure this is well-formatted for the LLM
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
