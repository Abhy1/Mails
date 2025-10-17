'use server';

/**
 * @fileOverview Checks if a recipient has a registered encryption key and prompts the user to either send an unencrypted email or invite the recipient to sign up.
 *
 * - recipientKeyRetrieval - A function that handles the recipient key retrieval process.
 * - RecipientKeyRetrievalInput - The input type for the recipientKeyRetrieval function.
 * - RecipientKeyRetrievalOutput - The return type for the recipientKeyRetrieval function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import type { UserProfile } from '@/lib/data';

// Initialize Firebase Admin SDK
if (!getApps().length) {
  // To keep client-side code clean, we will not expose the service account key.
  // In a real production environment, this should be handled securely (e.g., using environment variables or Google Secret Manager).
  // For this project, we rely on Application Default Credentials when deployed to Firebase/GCP.
  try {
    initializeApp({
      credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!))
    });
  } catch (e) {
    console.log("Could not initialize Firebase Admin SDK. Application Default Credentials will be used.");
    initializeApp();
  }
}

const db = getFirestore();

const RecipientKeyRetrievalInputSchema = z.object({
  recipientEmail: z.string().email().describe('The email address of the recipient.'),
  senderEmail: z.string().email().describe('The email address of the sender.'),
});
export type RecipientKeyRetrievalInput = z.infer<typeof RecipientKeyRetrievalInputSchema>;

const RecipientKeyRetrievalOutputSchema = z.object({
  hasKey: z.boolean().describe('Whether the recipient has a registered encryption key.'),
  prompt: z.string().describe('The prompt to display to the user, asking whether to send an unencrypted email or invite the recipient to sign up.'),
  recipientProfile: z.custom<UserProfile>().optional().nullable().describe('The full profile of the recipient if found.'),
});
export type RecipientKeyRetrievalOutput = z.infer<typeof RecipientKeyRetrievalOutputSchema>;

async function findUserByEmail(email: string): Promise<UserProfile | null> {
  const usersRef = db.collection('users');
  const snapshot = await usersRef.where('email', '==', email).limit(1).get();
  if (snapshot.empty) {
    return null;
  }
  const userDoc = snapshot.docs[0];
  return { id: userDoc.id, ...userDoc.data() } as UserProfile;
}

export async function recipientKeyRetrieval(input: RecipientKeyRetrievalInput): Promise<RecipientKeyRetrievalOutput> {
  return recipientKeyRetrievalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recipientKeyRetrievalPrompt',
  input: { schema: z.object({ recipientProfile: RecipientKeyRetrievalOutputSchema.shape.recipientProfile, hasKey: z.boolean() }) },
  output: { schema: z.object({ prompt: RecipientKeyRetrievalOutputSchema.shape.prompt }) },
  prompt: `You are a helpful assistant for a secure email app called CryptMail.
  
  A user is trying to send an encrypted email. You need to generate a friendly message for them based on whether the recipient has a CryptMail account (and thus an encryption key).
  
  {{#if hasKey}}
  The user '{{recipientProfile.name}}' ({{recipientProfile.email}}) has a key. This is just for your information. Do not generate a prompt. The prompt should be an empty string.
  {{else}}
  The recipient does not seem to have a CryptMail account.
  Generate a helpful and concise prompt for the sender.
  The prompt should ask them if they want to send the email unencrypted OR if they would prefer to cancel and invite the person to join CryptMail.
  Keep it under 2 sentences.
  {{/if}}
  `,
});

const recipientKeyRetrievalFlow = ai.defineFlow(
  {
    name: 'recipientKeyRetrievalFlow',
    inputSchema: RecipientKeyRetrievalInputSchema,
    outputSchema: RecipientKeyRetrievalOutputSchema,
  },
  async (input) => {
    const recipientProfile = await findUserByEmail(input.recipientEmail);
    const hasKey = !!recipientProfile;
    
    if (hasKey) {
      return {
        hasKey: true,
        prompt: '',
        recipientProfile,
      };
    } else {
      const { output } = await prompt({ hasKey: false, recipientProfile: null });
      return {
        hasKey: false,
        prompt: output?.prompt ?? "The recipient doesn't have an encryption key. Would you like to send an unencrypted email or invite them to join?",
        recipientProfile: null,
      };
    }
  }
);
