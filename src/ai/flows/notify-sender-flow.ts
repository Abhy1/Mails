'use server';

/**
 * @fileOverview A flow to notify the sender of an email about failed decryption attempts.
 *
 * - notifySender - A function that triggers the notification flow.
 * - NotifySenderInput - The input type for the notifySender function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, type App } from 'firebase-admin/app';
import type { UserProfile } from '@/lib/data';
import { firebaseConfig } from '@/firebase';

// Helper to initialize Firebase Admin SDK safely on the server.
function getAuthenticatedApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  // We are on the server, so we can use the admin SDK
  return initializeApp({
    projectId: firebaseConfig.projectId,
  });
}

const db = getFirestore(getAuthenticatedApp());

const NotifySenderInputSchema = z.object({
  senderEmail: z.string().email().describe("The email address of the original sender to be notified."),
  recipientProfile: z.custom<UserProfile>().describe("The profile of the user who failed the decryption attempt."),
  emailSubject: z.string().describe("The subject of the original email."),
  attemptType: z.enum(['key', 'biometric']).describe("The type of failed attempt."),
});
export type NotifySenderInput = z.infer<typeof NotifySenderInputSchema>;

export async function notifySender(input: NotifySenderInput): Promise<void> {
  await notifySenderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'notifySenderPrompt',
  input: { schema: NotifySenderInputSchema },
  output: { schema: z.object({ subject: z.string(), body: z.string() }) },
  prompt: `You are a security assistant for CryptMail. 
  A user, {{recipientProfile.name}} ({{recipientProfile.email}}), has just failed a decryption attempt on an email they received from one of your users.
  The subject of the original email was: "{{emailSubject}}".
  The failed attempt was a {{#if (eq attemptType 'key')}}secret key entry{{else}}biometric scan{{/if}}.
  
  Generate an email to be sent to the original sender to alert them of this security event.
  The email should be concise and clear.
  
  Generate a subject line for the email.
  Generate a body for the email.
  Do not include a salutation (like "Dear user").
  `,
});

const notifySenderFlow = ai.defineFlow(
  {
    name: 'notifySenderFlow',
    inputSchema: NotifySenderInputSchema,
    outputSchema: z.void(),
  },
  async (input) => {
    // Generate the notification content using an AI prompt
    const { output } = await prompt(input);

    if (!output) {
      console.error("Failed to generate notification content.");
      // Even if AI fails, send a hardcoded notification as a fallback
      const fallbackSubject = `Security Alert for your email: "${input.emailSubject}"`;
      const fallbackBody = `A failed ${input.attemptType} decryption attempt was made on your email by ${input.recipientProfile.name} (${input.recipientProfile.email}).`;

      await db.collection('emails').add({
        sender: {
          name: 'CryptMail Security',
          email: 'security@cryptmail.system',
        },
        recipient: {
          name: input.senderEmail,
          email: input.senderEmail,
        },
        subject: fallbackSubject,
        body: fallbackBody,
        date: new Date(),
        isRead: false,
        isEncrypted: false,
        attachment: null,
      });
      return;
    }

    // Create a new email document in Firestore to act as the notification
    await db.collection('emails').add({
      sender: {
        name: 'CryptMail Security',
        email: 'security@cryptmail.system',
      },
      recipient: {
        name: input.senderEmail, // The original sender is now the recipient
        email: input.senderEmail,
      },
      subject: output.subject,
      body: output.body,
      date: new Date(),
      isRead: false,
      isEncrypted: false, // Security alerts are not encrypted
      attachment: null,
    });
  }
);
