
'use client';

import * as React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Call } from '@/lib/chat-types';
import type { UserProfile } from '@/lib/mock-requests';

interface CallModalProps {
  callData: Call | null;
  companion: Omit<UserProfile, 'email' | 'createdAt' | 'role' | 'phoneNumber' | 'bio'>;
  onAnswer: () => void;
  onHangUp: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  remoteStream: MediaStream | null;
}

const Ringtone = ({ src, loop = true }: { src: string, loop?: boolean }) => {
    const audioRef = React.useRef<HTMLAudioElement>(null);
    React.useEffect(() => {
        audioRef.current?.play().catch(e => console.error("Ringtone autoplay failed:", e));
    }, []);
    return <audio ref={audioRef} src={src} autoPlay loop={loop} className="hidden" />;
};

export function CallModal({ callData, companion, onAnswer, onHangUp, isMuted, onToggleMute, remoteStream }: CallModalProps) {
    const remoteAudioRef = React.useRef<HTMLAudioElement>(null);
    const [callDuration, setCallDuration] = React.useState(0);

    React.useEffect(() => {
        if (remoteAudioRef.current && remoteStream) {
            remoteAudioRef.current.srcObject = remoteStream;
        }
    }, [remoteStream]);
    
    React.useEffect(() => {
        let interval: NodeJS.Timeout;
        if (callData?.status === 'connected') {
            interval = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
        } else {
            setCallDuration(0);
        }
        return () => clearInterval(interval);
    }, [callData?.status]);
    
    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const isOpen = callData?.status === 'ringing' || callData?.status === 'calling' || callData?.status === 'connected';

    const renderContent = () => {
        switch (callData?.status) {
            case 'ringing':
                return (
                    <>
                        <Ringtone src="/sounds/incoming.mp3" />
                        <div className="text-center">
                            <h2 className="text-lg font-semibold">تماس ورودی از طرف</h2>
                            <h1 className="text-2xl font-bold mt-1">{companion.displayName}</h1>
                        </div>
                        <div className="flex justify-center gap-6 mt-10">
                            <Button size="lg" className="bg-destructive hover:bg-destructive/90 rounded-full h-16 w-16 p-0" onClick={onHangUp}>
                                <PhoneOff className="w-7 h-7" />
                            </Button>
                            <Button size="lg" className="bg-green-500 hover:bg-green-600 rounded-full h-16 w-16 p-0" onClick={onAnswer}>
                                <Phone className="w-7 h-7" />
                            </Button>
                        </div>
                    </>
                );
            case 'calling':
                return (
                     <>
                        <Ringtone src="/sounds/ringing.mp3" />
                        <div className="text-center">
                            <h2 className="text-lg font-semibold">در حال تماس با</h2>
                            <h1 className="text-2xl font-bold mt-1">{companion.displayName}</h1>
                        </div>
                        <div className="flex justify-center mt-10">
                            <Button size="lg" className="bg-destructive hover:bg-destructive/90 rounded-full h-16 w-16 p-0" onClick={onHangUp}>
                                <PhoneOff className="w-7 h-7" />
                            </Button>
                        </div>
                    </>
                );
            case 'connected':
                return (
                    <>
                        <div className="text-center">
                            <h1 className="text-2xl font-bold">{companion.displayName}</h1>
                            <p className="text-lg font-mono tracking-wider mt-1">{formatDuration(callDuration)}</p>
                        </div>
                         <div className="flex justify-center gap-6 mt-10">
                            <Button variant={isMuted ? 'secondary' : 'default'} size="lg" className="rounded-full h-16 w-16 p-0" onClick={onToggleMute}>
                                {isMuted ? <MicOff className="w-7 h-7"/> : <Mic className="w-7 h-7" />}
                            </Button>
                            <Button size="lg" className="bg-destructive hover:bg-destructive/90 rounded-full h-16 w-16 p-0" onClick={onHangUp}>
                                <PhoneOff className="w-7 h-7" />
                            </Button>
                        </div>
                    </>
                );
            default:
                return null;
        }
    };
    

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onHangUp()}>
            <DialogContent className="sm:max-w-md p-8 flex flex-col justify-between items-center h-[400px]" dir="rtl" hideCloseButton>
                <div className="flex flex-col items-center gap-4">
                    <Avatar className="w-28 h-28 border-4 border-primary/20">
                        <AvatarImage src={companion.photoURL || undefined} alt={companion.displayName || ''} data-ai-hint="person avatar" />
                        <AvatarFallback className="text-4xl">{companion.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                </div>
                
                <div className="w-full">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={callData?.status}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />
            </DialogContent>
        </Dialog>
    );
}

// Add a new prop to DialogContent to conditionally hide the close button
const DialogContentWithConditionalClose = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { hideCloseButton?: boolean }
>(({ className, children, hideCloseButton, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
          "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-card p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
          className
      )}
      {...props}
    >
      {children}
      {!hideCloseButton && (
        <DialogPrimitive.Close className="absolute right-4 top-4 rtl:left-4 rtl:right-auto rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground z-10">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContentWithConditionalClose.displayName = 'DialogContentWithConditionalClose';

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
// We need to override the default DialogContent to accept a new prop
// This is a bit of a hack, but it's the cleanest way to do it without ejecting the component
(Dialog as any).Content = DialogContentWithConditionalClose;
