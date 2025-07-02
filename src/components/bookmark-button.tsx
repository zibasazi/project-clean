'use client';

import * as React from 'react';
import { Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useToast } from '@/hooks/use-toast';
import { toggleBookmark } from '@/app/actions';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface BookmarkButtonProps {
  requestId: string;
  initialState: boolean;
  className?: string;
}

export function BookmarkButton({ requestId, initialState, className }: BookmarkButtonProps) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { toast } = useToast();
  
  const [isBookmarked, setIsBookmarked] = React.useState(initialState);
  const [isLoading, setIsLoading] = React.useState(false);
  
  // Sync with initial state when it changes from parent
  React.useEffect(() => {
    setIsBookmarked(initialState);
  }, [initialState]);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userProfile) {
      openAuthModal();
      return;
    }

    if (isLoading) return;
    setIsLoading(true);

    const originalState = isBookmarked;
    // Optimistic update
    setIsBookmarked(!originalState);

    try {
      const result = await toggleBookmark(userProfile.uid, requestId);
      if (result.success) {
        setIsBookmarked(result.bookmarked);
        // Do not show toast for simple bookmarking to avoid being too noisy
        // toast({
        //   title: result.bookmarked ? "ذخیره شد" : "از ذخیره خارج شد",
        //   description: result.bookmarked ? "این آگهی به لیست علاقه‌مندی‌های شما اضافه شد." : "این آگهی از لیست علاقه‌مندی‌ها حذف شد.",
        // });
      } else {
        // Revert on failure
        setIsBookmarked(originalState);
        toast({ title: "خطا", description: "مشکلی در ذخیره کردن آگهی پیش آمد.", variant: "destructive" });
      }
    } catch (error) {
      setIsBookmarked(originalState);
      toast({ title: "خطا", description: "مشکلی در ارتباط با سرور پیش آمد.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };
  
  const animations = {
    icon: {
        initial: { scale: 1 },
        tap: { scale: 0.85, rotate: isBookmarked ? 10 : -10 },
        animate: { scale: isBookmarked ? 1.1 : 1 },
    },
    burst: {
        initial: { scale: 0, opacity: 0 },
        animate: { scale: [0, 1.4, 1], opacity: [0, 0.4, 0] },
        transition: { duration: 0.7, ease: "easeOut" },
    },
  };

  const tooltipText = isBookmarked ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها";

  return (
    <TooltipProvider delayDuration={200}>
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                variant="ghost"
                size="icon"
                onClick={handleClick}
                disabled={isLoading}
                aria-pressed={isBookmarked}
                aria-label={tooltipText}
                className={cn("relative rounded-full", className)}
                >
                    <motion.div
                        key={isBookmarked ? 'bookmarked' : 'not-bookmarked'}
                        initial={animations.icon.initial}
                        animate={animations.icon.animate}
                        whileTap={animations.icon.tap}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                        className="relative flex items-center justify-center"
                    >
                        <Bookmark className={cn("transition-all duration-300", isBookmarked ? "text-primary fill-primary" : "text-muted-foreground/60")} size={20} />
                        <AnimatePresence>
                            {isBookmarked && (
                            <motion.div
                                className="absolute inset-0 rounded-full"
                                style={{
                                background:
                                    "radial-gradient(circle, hsl(var(--primary) / 0.4) 0%, hsl(var(--primary) / 0) 80%)",
                                }}
                                {...animations.burst}
                            />
                            )}
                        </AnimatePresence>
                    </motion.div>
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <p>{tooltipText}</p>
            </TooltipContent>
        </Tooltip>
    </TooltipProvider>
  );
}
