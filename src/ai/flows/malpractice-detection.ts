// This is a server action.
'use server';

/**
 * @fileOverview Implements an AI-driven malpractice detection system for voting.
 *
 * - checkVotingSpeed - Checks if voting speed exceeds a threshold, indicating potential malpractice.
 * - MalpracticeDetectionInput - The input type for the checkVotingSpeed function.
 * - MalpracticeDetectionOutput - The return type for the checkVotingSpeed function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MalpracticeDetectionInputSchema = z.object({
  votesPerSource: z
    .number()
    .describe(
      'The number of votes observed from a single source in the last 60 seconds.'
    ),
});
export type MalpracticeDetectionInput = z.infer<typeof MalpracticeDetectionInputSchema>;

const MalpracticeDetectionOutputSchema = z.object({
  systemPaused: z
    .boolean()
    .describe(
      'Whether the system should be paused due to potential malpractice (True if votesPerSource exceeds the threshold, False otherwise).'
    ),
});
export type MalpracticeDetectionOutput = z.infer<typeof MalpracticeDetectionOutputSchema>;

export async function checkVotingSpeed(input: MalpracticeDetectionInput): Promise<MalpracticeDetectionOutput> {
  return malpracticeDetectionFlow(input);
}

const malpracticeDetectionPrompt = ai.definePrompt({
  name: 'malpracticeDetectionPrompt',
  input: {schema: MalpracticeDetectionInputSchema},
  output: {schema: MalpracticeDetectionOutputSchema},
  prompt: `You are an AI tasked with detecting potential voting malpractice.

  You will receive the number of votes from a single source in the last 60 seconds.
  If this number exceeds 5, you should set the systemPaused field to True. Otherwise, set it to False.

  Votes per source: {{{votesPerSource}}}`,
});

const malpracticeDetectionFlow = ai.defineFlow(
  {
    name: 'malpracticeDetectionFlow',
    inputSchema: MalpracticeDetectionInputSchema,
    outputSchema: MalpracticeDetectionOutputSchema,
  },
  async input => {
    const {output} = await malpracticeDetectionPrompt(input);
    return output!;
  }
);
