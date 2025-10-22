'use server';

import {
  recipientKeyRetrieval,
  type RecipientKeyRetrievalInput,
  type RecipientKeyRetrievalOutput,
} from '@/ai/flows/recipient-key-retrieval';
import { 
  notifySender,
  type NotifySenderInput,
} from '@/ai/flows/notify-sender-flow';

export async function checkRecipientKey(
  input: RecipientKeyRetrievalInput
): Promise<RecipientKeyRetrievalOutput> {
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
      recipientProfile: null,
    };
  }
}

export async function notifySenderOfFailedAttempt(input: NotifySenderInput): Promise<void> {
  try {
    await notifySender(input);
  } catch (error) {
    console.error('Error in notifySenderOfFailedAttempt:', error);
    // We can decide if we want to bubble this error up. For now, we'll log it.
  }
}
