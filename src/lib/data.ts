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
  date: string;
  isRead: boolean;
  isEncrypted: boolean;
  attachment?: {
    name: string;
    size: string;
  };
};

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  secretKey: string;
};

// This mockUser is now only for fallbacks or testing, not primary data source.
export const mockUser: UserProfile = {
  uid: 'mock-user-id',
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  secretKey: 'cRyPt0-k3Y-f0R-aL3X-d03-2024!',
};

export const mockEmails: Email[] = [
  {
    id: '1',
    sender: { name: 'Elena', email: 'elena@example.com' },
    recipient: { name: mockUser.name, email: mockUser.email },
    subject: 'Project Phoenix - Encrypted Update',
    body: 'Here are the confidential documents for Project Phoenix. Please review them at your earliest convenience. The key is required for access.',
    date: '2024-07-29T10:00:00Z',
    isRead: false,
    isEncrypted: true,
    attachment: {
      name: 'phoenix-docs.pdf',
      size: '2.5 MB',
    },
  },
  {
    id: '2',
    sender: { name: 'Team Sync', email: 'sync@example.com' },
    recipient: { name: mockUser.name, email: mockUser.email },
    subject: 'Weekly Team Standup Reminder',
    body: 'Just a friendly reminder about our weekly standup tomorrow at 9 AM. See you there!',
    date: '2024-07-28T15:30:00Z',
    isRead: true,
    isEncrypted: false,
  },
  {
    id: '3',
    sender: { name: 'John Smith', email: 'john.smith@example.com' },
    recipient: { name: mockUser.name, email: mockUser.email },
    subject: 'Confidential: Q3 Financials',
    body: 'Attached are the Q3 financial reports. This email is encrypted for security purposes.',
    date: '2024-07-27T11:45:00Z',
    isRead: false,
    isEncrypted: true,
    attachment: {
      name: 'Q3_Financials_Confidential.xlsx',
      size: '1.2 MB',
    },
  },
  {
    id: '4',
    sender: { name: 'Alice', email: 'alice@web.com' },
    recipient: { name: mockUser.name, email: mockUser.email },
    subject: 'Lunch Plans?',
    body: 'Hey! Are you free for lunch this Friday? Was thinking about that new cafe downtown.',
    date: '2024-07-26T09:20:00Z',
    isRead: true,
    isEncrypted: false,
  },
];

export const mockSentEmails: Email[] = [
  {
    id: 's1',
    sender: { name: mockUser.name, email: mockUser.email },
    recipient: { name: 'Dr. Evelyn Reed', email: 'e.reed@research.org' },
    subject: 'Re: Research Collaboration (Encrypted)',
    body: 'Dr. Reed, thank you for the opportunity. I have attached my preliminary findings. Access is key-protected.',
    date: '2024-07-28T18:00:00Z',
    isRead: false,
    isEncrypted: true,
    attachment: {
      name: 'prelim-findings.docx',
      size: '850 KB',
    },
  },
  {
    id: 's2',
    sender: { name: mockUser.name, email: mockUser.email },
    recipient: { name: 'Support', email: 'support@software.com' },
    subject: 'Bug Report - v1.2.3',
    body: 'Hello, I found a minor UI bug in the latest version. Details are in the attached screenshot. Thanks!',
    date: '2024-07-27T14:10:00Z',
    isRead: true,
    isEncrypted: false,
  },
];

export function getEmailById(id: string): Email | undefined {
  return [...mockEmails, ...mockSentEmails].find((email) => email.id === id);
}
