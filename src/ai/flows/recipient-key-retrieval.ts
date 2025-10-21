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
import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import type { UserProfile } from '@/lib/data';

// Helper to initialize Firebase Admin SDK safely
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccount) {
    console.warn(
      "Firebase Admin Service Account not found in environment variables. Using Application Default Credentials. This might not work in all environments."
    );
    return initializeApp();
  }

  try {
    const serviceAccountJson = JSON.parse(serviceAccount);
    return initializeApp({
      credential: cert(serviceAccountJson),
    });
  } catch (e: any) {
    console.error('Error initializing Firebase Admin SDK with service account:', e.message);
    throw new Error('Failed to initialize Firebase Admin SDK. Please check your FIREBASE_SERVICE_ACCOUNT_KEY.');
  }
}


const db = getFirestore(getAdminApp());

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
  const data = userDoc.data();
  return {
    uid: userDoc.id,
    name: data.name,
    email: data.email,
    secretKey: data.secretKey,
    createdAt: data.createdAt,
  } as UserProfile;
}

export async function recipientKeyRetrieval(input: RecipientKeyRetrievalInput): Promise<RecipientKeyRetrievalOutput> {
  return recipientKeyRetrievalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recipientKeyRetrievalPrompt',
  input: { schema: z.object({ hasKey: z.boolean(), recipientProfile: RecipientKeyRetrievalOutputSchema.shape.recipientProfile.optional() }) },
  output: { schema: z.object({ prompt: RecipientKeyRetrievalOutputSchema.shape.prompt }) },
  prompt: `You are a helpful assistant for a secure email app called CryptMail.
  
  A user is trying to send an encrypted email. You need to generate a friendly message for them based on whether the recipient has a CryptMail account (and thus an encryption key).
  
  {{#if hasKey}}
  The user '{{recipientProfile.name}}' ({{recipientProfile.email}}) has a key. The email will be encrypted. Do not generate a prompt. The prompt should be an empty string.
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
      const { output } = await prompt({ hasKey: false });
      return {
        hasKey: false,
        prompt: output?.prompt ?? "The recipient doesn't have an encryption key. Would you like to send an unencrypted email or invite them to join?",
        recipientProfile: null,
      };
    }
  }
);
