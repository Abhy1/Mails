'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanFace, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ScanStatus = 'idle' | 'scanning' | 'success' | 'failure';

export function BiometricScanner({ onComplete }: { onComplete: () => void }) {
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (status === 'scanning') {
      const timer = setTimeout(() => {
        // Simulate a 10% chance of failure for demo purposes
        if (Math.random() < 0.1 && attempts < 1) {
          setStatus('failure');
          setAttempts(attempts + 1);
        } else {
          setStatus('success');
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [status, attempts]);

  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => {
        onComplete();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [status, onComplete]);

  const handleScan = () => {
    setStatus('scanning');
  };

  const handleRetry = () => {
    setStatus('scanning');
  };

  const getStatusContent = () => {
    switch (status) {
      case 'scanning':
        return (
          <div className="flex flex-col items-center justify-center text-center">
            <p className="font-semibold text-primary mb-2">Scanning...</p>
            <p className="text-sm text-muted-foreground">
              Please hold still and look at the camera.
            </p>
          </div>
        );
      case 'success':
        return (
          <div className="flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />
            <p className="font-semibold text-green-500">Scan Successful</p>
          </div>
        );
      case 'failure':
        return (
          <div className="flex flex-col items-center justify-center text-center">
            <XCircle className="h-10 w-10 text-destructive mb-2" />
            <p className="font-semibold text-destructive">Scan Failed</p>
            <p className="text-sm text-muted-foreground">Please try again.</p>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center text-center">
            <ScanFace className="h-10 w-10 text-muted-foreground mb-2" />
            <p className="font-semibold">Ready to Scan</p>
            <p className="text-sm text-muted-foreground">
              Center your face in the frame.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6 p-6 rounded-lg border-2 border-dashed">
      <div className="relative w-48 h-48 flex items-center justify-center overflow-hidden rounded-full border">
        <AnimatePresence>
          {status === 'scanning' && (
            <motion.div
              className="absolute top-0 left-0 w-full h-2 bg-accent"
              initial={{ y: 0 }}
              animate={{ y: '100%' }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                repeatType: 'loop',
                ease: 'linear',
              }}
            />
          )}
        </AnimatePresence>
        <div className="z-10">{getStatusContent()}</div>
      </div>

      {status === 'idle' && (
        <Button onClick={handleScan} className="w-full max-w-xs">
          <ScanFace className="mr-2 h-4 w-4" /> Start Scan
        </Button>
      )}
      {status === 'failure' && (
        <Button onClick={handleRetry} className="w-full max-w-xs">
          Retry Scan
        </Button>
      )}
    </div>
  );
}
