'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

// Ripple Effect Component
interface RippleProps {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export function RippleEffect({ className, children, onClick, disabled }: RippleProps) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const id = Date.now();

    setRipples(prev => [...prev, { id, x, y }]);

    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== id));
    }, 600);

    onClick?.();
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden cursor-pointer select-none',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      onClick={handleClick}
    >
      {children}
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute pointer-events-none rounded-full bg-white/30 animate-ping"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
            animationDuration: '600ms'
          }}
        />
      ))}
    </div>
  );
}

// Hover Lift Effect
interface HoverLiftProps {
  className?: string;
  children: React.ReactNode;
  intensity?: 'low' | 'medium' | 'high';
}

export function HoverLift({ className, children, intensity = 'medium' }: HoverLiftProps) {
  const intensityClasses = {
    low: 'hover:shadow-md hover:-translate-y-0.5',
    medium: 'hover:shadow-lg hover:-translate-y-1',
    high: 'hover:shadow-xl hover:-translate-y-2'
  };

  return (
    <div
      className={cn(
        'transition-all duration-300 ease-out',
        intensityClasses[intensity],
        className
      )}
    >
      {children}
    </div>
  );
}

// Pulse Animation
interface PulseProps {
  className?: string;
  children: React.ReactNode;
  active?: boolean;
  duration?: number;
}

export function Pulse({ className, children, active = false, duration = 1000 }: PulseProps) {
  return (
    <div
      className={cn(
        'transition-all duration-300',
        active && 'animate-pulse',
        className
      )}
      style={{ animationDuration: `${duration}ms` }}
    >
      {children}
    </div>
  );
}

// Bounce Animation
interface BounceProps {
  className?: string;
  children: React.ReactNode;
  trigger?: boolean;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export function Bounce({ className, children, trigger = false, direction = 'up' }: BounceProps) {
  const directionClasses = {
    up: 'animate-bounce',
    down: 'animate-bounce-reverse',
    left: 'animate-bounce-left',
    right: 'animate-bounce-right'
  };

  return (
    <div
      className={cn(
        'transition-all duration-300',
        trigger && directionClasses[direction],
        className
      )}
    >
      {children}
    </div>
  );
}

// Shake Animation
interface ShakeProps {
  className?: string;
  children: React.ReactNode;
  trigger?: boolean;
}

export function Shake({ className, children, trigger = false }: ShakeProps) {
  return (
    <div
      className={cn(
        'transition-all duration-300',
        trigger && 'animate-shake',
        className
      )}
    >
      {children}
    </div>
  );
}

// Fade In Animation
interface FadeInProps {
  className?: string;
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
}

export function FadeIn({ 
  className, 
  children, 
  delay = 0, 
  duration = 500, 
  direction = 'fade' 
}: FadeInProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const directionClasses = {
    fade: 'opacity-0',
    up: 'opacity-0 translate-y-4',
    down: 'opacity-0 -translate-y-4',
    left: 'opacity-0 translate-x-4',
    right: 'opacity-0 -translate-x-4'
  };

  return (
    <div
      className={cn(
        'transition-all ease-out',
        isVisible ? 'opacity-100 translate-y-0 translate-x-0' : directionClasses[direction],
        className
      )}
      style={{ transitionDuration: `${duration}ms` }}
    >
      {children}
    </div>
  );
}

// Scale Animation
interface ScaleProps {
  className?: string;
  children: React.ReactNode;
  scale?: number;
  hover?: boolean;
  active?: boolean;
}

export function Scale({ className, children, scale = 1.05, hover = true, active = false }: ScaleProps) {
  return (
    <div
      className={cn(
        'transition-transform duration-200 ease-out',
        hover && `hover:scale-${Math.round(scale * 100)}`,
        active && `scale-${Math.round(scale * 100)}`,
        className
      )}
    >
      {children}
    </div>
  );
}

// Rotate Animation
interface RotateProps {
  className?: string;
  children: React.ReactNode;
  degrees?: number;
  hover?: boolean;
  active?: boolean;
}

export function Rotate({ className, children, degrees = 180, hover = true, active = false }: RotateProps) {
  return (
    <div
      className={cn(
        'transition-transform duration-300 ease-out',
        hover && `hover:rotate-${degrees}`,
        active && `rotate-${degrees}`,
        className
      )}
    >
      {children}
    </div>
  );
}

// Glow Effect
interface GlowProps {
  className?: string;
  children: React.ReactNode;
  color?: string;
  intensity?: 'low' | 'medium' | 'high';
  hover?: boolean;
}

export function Glow({ 
  className, 
  children, 
  color = 'blue', 
  intensity = 'medium', 
  hover = true 
}: GlowProps) {
  const intensityClasses = {
    low: 'shadow-sm',
    medium: 'shadow-md',
    high: 'shadow-lg'
  };

  const colorClasses = {
    blue: 'shadow-blue-500/50',
    green: 'shadow-green-500/50',
    red: 'shadow-red-500/50',
    yellow: 'shadow-yellow-500/50',
    purple: 'shadow-purple-500/50',
    pink: 'shadow-pink-500/50'
  };

  return (
    <div
      className={cn(
        'transition-all duration-300',
        intensityClasses[intensity],
        hover && `hover:${intensityClasses[intensity]} hover:${colorClasses[color as keyof typeof colorClasses]}`,
        className
      )}
    >
      {children}
    </div>
  );
}

// Loading Spinner
interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}

export function LoadingSpinner({ className, size = 'md', color = 'blue' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const colorClasses = {
    blue: 'text-blue-500',
    green: 'text-green-500',
    red: 'text-red-500',
    yellow: 'text-yellow-500',
    purple: 'text-purple-500',
    pink: 'text-pink-500',
    gray: 'text-gray-500'
  };

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-gray-300 border-t-transparent',
        sizeClasses[size],
        colorClasses[color as keyof typeof colorClasses],
        className
      )}
    />
  );
}

// Progress Bar
interface ProgressBarProps {
  className?: string;
  progress: number;
  color?: string;
  animated?: boolean;
}

export function ProgressBar({ className, progress, color = 'blue', animated = true }: ProgressBarProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    pink: 'bg-pink-500'
  };

  return (
    <div className={cn('w-full bg-gray-200 rounded-full h-2', className)}>
      <div
        className={cn(
          'h-2 rounded-full transition-all duration-300 ease-out',
          colorClasses[color as keyof typeof colorClasses],
          animated && 'animate-pulse'
        )}
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
    </div>
  );
}

// Typing Indicator
interface TypingIndicatorProps {
  className?: string;
  dots?: number;
  speed?: number;
}

export function TypingIndicator({ className, dots = 3, speed = 500 }: TypingIndicatorProps) {
  return (
    <div className={cn('flex items-center space-x-1', className)}>
      {Array.from({ length: dots }).map((_, index) => (
        <div
          key={index}
          className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"
          style={{
            animationDelay: `${index * (speed / dots)}ms`,
            animationDuration: `${speed}ms`
          }}
        />
      ))}
    </div>
  );
}

// Heart Beat Animation
interface HeartBeatProps {
  className?: string;
  children: React.ReactNode;
  active?: boolean;
}

export function HeartBeat({ className, children, active = false }: HeartBeatProps) {
  return (
    <div
      className={cn(
        'transition-all duration-300',
        active && 'animate-pulse scale-110',
        className
      )}
    >
      {children}
    </div>
  );
}

// Slide In Animation
interface SlideInProps {
  className?: string;
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
  duration?: number;
}

export function SlideIn({ 
  className, 
  children, 
  direction = 'left', 
  delay = 0, 
  duration = 300 
}: SlideInProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const directionClasses = {
    left: 'translate-x-full',
    right: '-translate-x-full',
    up: 'translate-y-full',
    down: '-translate-y-full'
  };

  return (
    <div
      className={cn(
        'transition-transform ease-out',
        isVisible ? 'translate-x-0 translate-y-0' : directionClasses[direction],
        className
      )}
      style={{ transitionDuration: `${duration}ms` }}
    >
      {children}
    </div>
  );
}
