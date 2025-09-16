
'use client';

import { Download } from 'lucide-react';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { Button } from './ui/button';
import { AnimatePresence, motion } from 'framer-motion';

export function InstallPwaButton() {
  const { installPromptEvent, triggerInstallPrompt, isAppInstalled } = useInstallPrompt();

  const handleInstallClick = async () => {
    const installed = await triggerInstallPrompt();
    if (installed) {
      // You can add a toast or other feedback here if needed
    }
  };

  if (isAppInstalled || !installPromptEvent) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed bottom-20 right-4 z-50"
        initial={{ scale: 0, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0, opacity: 0, y: 50 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <Button
          onClick={handleInstallClick}
          className="rounded-full h-14 w-14 p-0 shadow-lg bg-primary hover:bg-primary/90"
          aria-label="نصب اپلیکیشن"
        >
          <Download className="h-6 w-6" />
        </Button>
      </motion.div>
    </AnimatePresence>
  );
}
