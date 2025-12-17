'use server';

/**
 * @fileOverview Provides feedback on the validity of an Aadhaar number entered by a polling officer.
 *
 * - aadhaarVerificationFeedback - A function that provides feedback on Aadhaar verification.
 * - AadhaarVerificationInput - The input type for the aadhaarVerificationFeedback function.
 * - AadhaarVerificationOutput - The return type for the aadhaarVerificationFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AadhaarVerificationInputSchema = z.object({
  aadhaarNumber: z
    .string()
    .describe('The Aadhaar number entered by the polling officer.'),
  isValid: z.boolean().describe('Whether the Aadhaar number is valid.'),
  hasVoted: z.boolean().describe('Whether the voter has already voted.'),
});
export type AadhaarVerificationInput = z.infer<typeof AadhaarVerificationInputSchema>;

const AadhaarVerificationOutputSchema = z.object({
  feedbackMessage: z.string().describe('The feedback message to display to the polling officer.'),
});
export type AadhaarVerificationOutput = z.infer<typeof AadhaarVerificationOutputSchema>;

export async function aadhaarVerificationFeedback(
  input: AadhaarVerificationInput
): Promise<AadhaarVerificationOutput> {
  return aadhaarVerificationFeedbackFlow(input);
}

const aadhaarVerificationFeedbackPrompt = ai.definePrompt({
  name: 'aadhaarVerificationFeedbackPrompt',
  input: {schema: AadhaarVerificationInputSchema},
  output: {schema: AadhaarVerificationOutputSchema},
  prompt: `You are an AI assistant providing feedback to a polling officer on the validity of an Aadhaar number.

  Based on the following information, generate a concise and informative feedback message for the polling officer:

  Aadhaar Number: {{{aadhaarNumber}}}
  Is Valid: {{#if isValid}}Yes{{else}}No{{/if}}
  Has Voted: {{#if hasVoted}}Yes{{else}}No{{/if}}

  The feedback message should clearly indicate whether the Aadhaar number is valid and whether the voter is eligible to vote.
  If the Aadhaar is valid and the voter hasn't voted, indicate that the voting kiosk should be unlocked.
  If the Aadhaar is invalid or the voter has already voted, explain why the voter is not eligible.
`,
});

const aadhaarVerificationFeedbackFlow = ai.defineFlow(
  {
    name: 'aadhaarVerificationFeedbackFlow',
    inputSchema: AadhaarVerificationInputSchema,
    outputSchema: AadhaarVerificationOutputSchema,
  },
  async input => {
    const {output} = await aadhaarVerificationFeedbackPrompt(input);
    return output!;
  }
);
