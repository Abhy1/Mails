'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { formatDistanceToNow, toDate } from 'date-fns';
import { Lock, Mail, MailOpen } from 'lucide-react';
import type { Email } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type EmailListProps = {
  emails: Email[];
};

export function EmailList({ emails }: EmailListProps) {
    if (emails.length === 0) {
        return <div className="text-center text-muted-foreground p-8">No emails here.</div>
    }

  return (
    <div className="divide-y">
      <AnimatePresence>
        {emails.map((email, i) => {
            const emailDate = email.date ? (email.date as any).toDate ? (email.date as any).toDate() : new Date(email.date) : new Date();
            return (
          <motion.div
            key={email.id}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            layout
          >
            <Link
              href={`/dashboard/view/${email.id}`}
              className={cn(
                'flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors cursor-pointer',
                !email.isRead && 'bg-primary/5'
              )}
            >
              <div className="pt-1">
                {email.isRead ? (
                  <MailOpen className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <Mail className="w-5 h-5 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <p
                    className={cn(
                      'font-semibold truncate',
                      !email.isRead && 'text-primary'
                    )}
                  >
                    {email.sender.name}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
                    {email.isEncrypted && (
                      <Lock className="w-3 h-3 text-amber-500" />
                    )}
                    <span>
                      {formatDistanceToNow(emailDate, {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
                <p className="font-medium truncate">{email.subject}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {email.isEncrypted ? 'This message is encrypted' : email.body}
                </p>
                {email.attachment && (
                  <Badge variant="secondary" className="mt-2">
                    Attachment: {email.attachment.name}
                  </Badge>
                )}
              </div>
            </Link>
          </motion.div>
        )})}
      </AnimatePresence>
    </div>
  );
}
