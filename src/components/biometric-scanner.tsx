'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanFace, CheckCircle2, XCircle, VideoOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

type ScanStatus = 'idle' | 'scanning' | 'success' | 'failure';

type BiometricScannerProps = {
  onComplete: (success: boolean) => void;
  maxAttempts?: number;
};

export function BiometricScanner({ onComplete, maxAttempts = 3 }: BiometricScannerProps) {
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [attempts, setAttempts] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const stopCameraStream = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  const getCameraPermission = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('Camera API not supported');
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Not Supported',
        description: 'Your browser does not support camera access for this feature.',
      });
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return true;
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings.',
      });
      return false;
    }
  }, [toast]);

  // Cleanup effect to stop camera on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  useEffect(() => {
    if (status === 'scanning') {
      const timer = setTimeout(() => {
        stopCameraStream();
        // Simulate a scan failure. In a real app, this would come from a face recognition API.
        const scanSucceeded = Math.random() > 0.3; // 70% chance of success for demo

        if (!scanSucceeded && attempts < maxAttempts - 1) {
          setStatus('failure');
          const newAttempts = attempts + 1;
          setAttempts(newAttempts);
          toast({
            variant: 'destructive',
            title: 'Biometric Scan Failed',
            description: `Could not verify identity. ${maxAttempts - newAttempts} attempts remaining.`,
          });
          onComplete(false);
        } else {
          setStatus('success');
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [status, attempts, stopCameraStream, toast, onComplete, maxAttempts]);

  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => {
        onComplete(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [status, onComplete]);

  const handleScan = async () => {
    if (attempts >= maxAttempts) {
        toast({
            variant: 'destructive',
            title: 'Too Many Attempts',
            description: 'You have exceeded the maximum number of scan attempts.',
        });
        return;
    }
    const permissionGranted = await getCameraPermission();
    if (!permissionGranted) {
      toast({
        variant: 'destructive',
        title: 'Cannot Scan',
        description: 'Camera permission is required. Please enable it and try again.',
      });
      return;
    }
    setStatus('scanning');
  };

  const handleRetry = () => {
    handleScan(); // Re-run the permission check and scan
  };

  const StatusIcon = () => {
    switch (status) {
      case 'scanning': return <p className="font-semibold text-primary mb-2">Scanning...</p>;
      case 'success': return <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />;
      case 'failure': return <XCircle className="h-10 w-10 text-destructive mb-2" />;
      default: return <ScanFace className="h-10 w-10 text-muted-foreground mb-2" />;
    }
  };

  const StatusText = () => {
     switch (status) {
      case 'scanning': return <p className="text-sm text-muted-foreground">Please hold still and look at the camera.</p>;
      case 'success': return <p className="font-semibold text-green-500">Scan Successful</p>;
      case 'failure': return <p className="font-semibold text-destructive">Scan Failed</p>;
      default: return <p className="font-semibold">Ready to Scan</p>;
    }
  };

  const remainingAttempts = maxAttempts - attempts;
  const isLocked = remainingAttempts <= 0;

  return (
    <div className="flex flex-col items-center space-y-4 p-6 rounded-lg border-2 border-dashed">
      <div className="relative w-64 h-48 flex items-center justify-center overflow-hidden rounded-lg border bg-secondary">
        <video
          ref={videoRef}
          className="w-full h-full object-cover scale-x-[-1]"
          autoPlay
          playsInline
          muted
        />
        {status !== 'scanning' && hasCameraPermission !== true && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center p-4">
            <VideoOff className="h-10 w-10 text-destructive mb-2" />
            <p className="font-semibold text-destructive">Camera Disabled</p>
            <p className="text-sm text-muted-foreground">Enable camera access to proceed.</p>
          </div>
        )}
        <AnimatePresence>
          {status === 'scanning' && (
            <motion.div
              className="absolute inset-0 border-4 border-primary rounded-lg"
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
            >
              <motion.div
                className="absolute top-0 left-0 w-full h-1 bg-accent"
                initial={{ y: 0 }}
                animate={{ y: '12rem' }}
                transition={{ duration: 2.5, repeat: Infinity, repeatType: 'loop', ease: 'linear' }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {status !== 'idle' && status !== 'scanning' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center">
            <StatusIcon />
            <StatusText />
            {status === 'failure' && <p className="text-sm text-muted-foreground">Please try again.</p>}
          </div>
        )}
      </div>

      <div className="w-full max-w-xs space-y-2">
        {status === 'idle' && (
          <Button
            onClick={handleScan}
            className="w-full"
            disabled={isLocked}
          >
            <ScanFace className="mr-2 h-4 w-4" /> Start Scan
          </Button>
        )}
        {status === 'failure' && (
          <Button onClick={handleRetry} className="w-full" disabled={isLocked}>
            Retry Scan
          </Button>
        )}
      </div>
       {isLocked && (
            <p className="text-sm font-semibold text-destructive">Maximum attempts reached. Access denied.</p>
        )}
    </div>
  );
}
