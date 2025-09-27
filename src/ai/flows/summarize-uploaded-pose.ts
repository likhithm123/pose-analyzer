// SummarizeUploadedPose story implementation.
'use server';
/**
 * @fileOverview Summarizes a yoga pose detected in an uploaded image.
 *
 * - summarizeUploadedPose - A function that takes an image data URI and returns a summary of the detected pose.
 * - SummarizeUploadedPoseInput - The input type for the summarizeUploadedPose function.
 * - SummarizeUploadedPoseOutput - The return type for the summarizeUploadedPose function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeUploadedPoseInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a yoga pose, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
});
export type SummarizeUploadedPoseInput = z.infer<typeof SummarizeUploadedPoseInputSchema>;

const SummarizeUploadedPoseOutputSchema = z.object({
  poseName: z.string().describe('The name of the detected yoga pose.'),
  keyAlignmentPoints: z
    .string()
    .describe('Key alignment points for the detected yoga pose.'),
  potentialBenefits: z.string().describe('Potential benefits of the detected yoga pose.'),
});
export type SummarizeUploadedPoseOutput = z.infer<typeof SummarizeUploadedPoseOutputSchema>;

export async function summarizeUploadedPose(
  input: SummarizeUploadedPoseInput
): Promise<SummarizeUploadedPoseOutput> {
  return summarizeUploadedPoseFlow(input);
}

const summarizeUploadedPosePrompt = ai.definePrompt({
  name: 'summarizeUploadedPosePrompt',
  input: {schema: SummarizeUploadedPoseInputSchema},
  output: {schema: SummarizeUploadedPoseOutputSchema},
  prompt: `You are an expert yoga instructor. A user will upload a photo of a yoga pose. You will analyze the pose and provide a summary, including the name of the pose, key alignment points, and potential benefits.

Analyze the following yoga pose:

{{media url=photoDataUri}}

Respond in the following format:
Pose Name: [Name of the pose]
Key Alignment Points: [Key alignment points for the pose]
Potential Benefits: [Potential benefits of the pose]`, // Added missing backticks
});

const summarizeUploadedPoseFlow = ai.defineFlow(
  {
    name: 'summarizeUploadedPoseFlow',
    inputSchema: SummarizeUploadedPoseInputSchema,
    outputSchema: SummarizeUploadedPoseOutputSchema,
  },
  async input => {
    const {output} = await summarizeUploadedPosePrompt(input);
    return output!;
  }
);
