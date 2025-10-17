'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanFace, CheckCircle2, XCircle, VideoOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type ScanStatus = 'idle' | 'scanning' | 'success' | 'failure';

export function BiometricScanner({ onComplete }: { onComplete: () => void }) {
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [attempts, setAttempts] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('Camera API not supported');
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description:
            'Your browser does not support camera access for this feature.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description:
            'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
      // Clean up and stop the camera stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [toast]);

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
    if (!hasCameraPermission) {
      toast({
        variant: 'destructive',
        title: 'Cannot Scan',
        description:
          'Camera permission is required. Please enable it and try again.',
      });
      return;
    }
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
    <div className="flex flex-col items-center space-y-4 p-6 rounded-lg border-2 border-dashed">
      <div className="relative w-64 h-48 flex items-center justify-center overflow-hidden rounded-lg border bg-secondary">
        <video
          ref={videoRef}
          className="w-full h-full object-cover scale-x-[-1]" // mirror the video
          autoPlay
          playsInline
          muted
        />
        {!hasCameraPermission && status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center p-4">
            <VideoOff className="h-10 w-10 text-destructive mb-2" />
            <p className="font-semibold text-destructive">Camera Disabled</p>
            <p className="text-sm text-muted-foreground">
              Enable camera access to proceed.
            </p>
          </div>
        )}
        <AnimatePresence>
          {status === 'scanning' && (
            <motion.div
              className="absolute inset-0 border-4 border-primary rounded-lg"
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.5,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
            >
              <motion.div
                className="absolute top-0 left-0 w-full h-1 bg-accent"
                initial={{ y: 0 }}
                animate={{ y: '12rem' }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  repeatType: 'loop',
                  ease: 'linear',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {status !== 'idle' && status !== 'scanning' && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            {getStatusContent()}
          </div>
        )}
      </div>

      <div className="w-full max-w-xs space-y-2">
        {status === 'idle' && (
          <Button
            onClick={handleScan}
            className="w-full"
            disabled={!hasCameraPermission}
          >
            <ScanFace className="mr-2 h-4 w-4" /> Start Scan
          </Button>
        )}
        {status === 'failure' && (
          <Button onClick={handleRetry} className="w-full">
            Retry Scan
          </Button>
        )}
      </div>
    </div>
  );
}
