// src/components/ui/progress-indicator.tsx
'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'

interface ProgressIndicatorProps {
    step: number;
    isFirstStep: boolean;
    hasSpecifics: boolean;
    onContinue: () => void;
    onBack: () => void;
}

const ProgressIndicator = ({ step, onContinue, onBack, isFirstStep, hasSpecifics }: ProgressIndicatorProps) => {

    const stepWidths = ['24px', '60px', '96px'];
    
    return (
        <div className="flex flex-col items-center justify-center gap-8 w-full max-w-sm">

            {/* Buttons container */}
            <div className="w-full">
                <motion.div
                    className="flex items-center gap-2"
                    animate={{
                        justifyContent: isFirstStep ? 'flex-end' : 'space-between'
                    }}
                >
                    {!isFirstStep && (
                        <motion.div
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onBack}
                                className="font-semibold"
                            >
                                بازگشت
                            </Button>
                        </motion.div>
                    )}
                    <Button
                        type="button"
                        onClick={onContinue}
                        className={cn(
                            "font-semibold text-base flex-grow",
                            !isFirstStep && 'flex-grow-0'
                        )}
                    >
                        <div className="flex items-center font-semibold justify-center gap-2">
                            {step === 2 && (
                                <motion.div
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                                >
                                    <CircleCheck size={16} />
                                </motion.div>
                            )}
                            {step === 1 ? 'ادامه' : hasSpecifics ? 'ثبت نهایی آگهی' : 'ثبت آگهی'}
                        </div>
                    </Button>
                    
                </motion.div>
                 {step === 2 && hasSpecifics && (
                     <Button
                        type="button"
                        variant="link"
                        onClick={onContinue}
                        className="w-full mt-2 text-muted-foreground"
                    >
                        رد کردن و ثبت آگهی
                    </Button>
                 )}
            </div>
        </div>
    )
}

export default ProgressIndicator
