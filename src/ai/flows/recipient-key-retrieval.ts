'use server';

/**
 * @fileOverview Checks if a recipient has a registered encryption key and prompts the user to either send an unencrypted email or invite the recipient to sign up.
 *
 * - recipientKeyRetrieval - A function that handles the recipient key retrieval process.
 * - RecipientKeyRetrievalInput - The input type for the recipientKeyRetrieval function.
 * - RecipientKeyRetrievalOutput - The return type for the recipientKeyRetrieval function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecipientKeyRetrievalInputSchema = z.object({
  recipientEmail: z.string().email().describe('The email address of the recipient.'),
  senderEmail: z.string().email().describe('The email address of the sender.'),
});
export type RecipientKeyRetrievalInput = z.infer<typeof RecipientKeyRetrievalInputSchema>;

const RecipientKeyRetrievalOutputSchema = z.object({
  hasKey: z.boolean().describe('Whether the recipient has a registered encryption key.'),
  prompt: z.string().describe('The prompt to display to the user, asking whether to send an unencrypted email or invite the recipient to sign up.'),
});
export type RecipientKeyRetrievalOutput = z.infer<typeof RecipientKeyRetrievalOutputSchema>;

export async function recipientKeyRetrieval(input: RecipientKeyRetrievalInput): Promise<RecipientKeyRetrievalOutput> {
  return recipientKeyRetrievalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recipientKeyRetrievalPrompt',
  input: {schema: RecipientKeyRetrievalInputSchema},
  output: {schema: RecipientKeyRetrievalOutputSchema},
  prompt: `You are an assistant that determines if an email recipient has a registered encryption key.

  Based on the available information about the recipient {{{recipientEmail}}}, determine if they have a registered encryption key associated with CryptMail.
  If the recipient does not have a key, you should provide a prompt to the user, asking whether they would like to send an unencrypted email or invite the recipient to sign up for CryptMail.
  If the recipient does have a key, indicate that to the user.

  Sender Email: {{{senderEmail}}}
  Recipient Email: {{{recipientEmail}}}

  Consider that the keys might have been registered with other email addresses and provide any options to send the e-mail to those other registered addresses instead of prompting to send an unencrypted e-mail.

  Return your answer in JSON format with the following keys:
  - hasKey: true or false
  - prompt: A string prompt to display to the user if hasKey is false, otherwise an empty string.
`,
});

const recipientKeyRetrievalFlow = ai.defineFlow(
  {
    name: 'recipientKeyRetrievalFlow',
    inputSchema: RecipientKeyRetrievalInputSchema,
    outputSchema: RecipientKeyRetrievalOutputSchema,
  },
  async input => {
    // In a real implementation, this would check a database or some other service
    // to determine if the recipient has a registered encryption key.
    // For this example, we'll just assume that the recipient doesn't have a key.
    const {output} = await prompt(input);
    return output!;
  }
);
