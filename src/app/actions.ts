// @/app/actions.ts
'use server';

import {
  recipientKeyRetrieval,
  type RecipientKeyRetrievalInput,
  type RecipientKeyRetrievalOutput,
} from '@/ai/flows/recipient-key-retrieval';

export async function checkRecipientKey(
  input: RecipientKeyRetrievalInput
): Promise<RecipientKeyRetrievalOutput> {
  // In a real app, you might add more logic here, like authentication checks.
  try {
    const result = await recipientKeyRetrieval(input);
    return result;
  } catch (error) {
    console.error('Error in checkRecipientKey:', error);
    // Fallback for when AI is not available or fails
    return {
      hasKey: false,
      prompt:
        "Could not verify recipient's encryption status. Would you like to send an unencrypted email, or cancel and try again later?",
    };
  }
}
