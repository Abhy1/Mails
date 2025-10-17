import type { Timestamp } from 'firebase/firestore';

export type Email = {
  id: string;
  sender: {
    name: string;
    email: string;
  };
  recipient: {
    name: string;
    email: string;
  };
  subject: string;
  body: string;
  date: Timestamp | string;
  isRead: boolean;
  isEncrypted: boolean;
  attachment?: {
    name: string;
    size: string;
  } | null;
};

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  secretKey: string;
  createdAt?: Timestamp;
};

// Mock user is no longer used for primary data, only as a fallback structure.
export const mockUser: UserProfile = {
  uid: 'mock-user-id',
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  secretKey: 'cRyPt0-k3Y-f0R-aL3X-d03-2024!',
};

// All mock email data is removed as we are now using Firestore.
export const mockEmails: Email[] = [];
export const mockSentEmails: Email[] = [];

// This function is no longer reliable as data is in Firestore.
// It can be removed or adapted to fetch from Firestore if needed elsewhere.
export function getEmailById(id: string): Email | undefined {
  return undefined;
}
